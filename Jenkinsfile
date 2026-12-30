def dockerCommand() {
    def status = sh(script: 'docker info >/dev/null 2>&1', returnStatus: true)
    return status == 0 ? 'docker' : 'sudo docker'
}

def ensureSshpassAvailable() {
    sh '''
        set -e
        if command -v sshpass >/dev/null 2>&1; then
          exit 0
        fi
        echo "sshpass nao encontrado; tentando instalar no agente Jenkins..."
        if command -v apt-get >/dev/null 2>&1; then
          sudo -n apt-get update -qq
          sudo -n apt-get install -y sshpass
        elif command -v yum >/dev/null 2>&1; then
          sudo -n yum install -y sshpass
        elif command -v dnf >/dev/null 2>&1; then
          sudo -n dnf install -y sshpass
        else
          echo "ERRO: sshpass ausente. No Jenkins: sudo apt-get install -y sshpass"
          exit 1
        fi
        command -v sshpass >/dev/null
    '''
}

def pushToNexus(String image, String version, String loginHost, String credentialsId) {
    try {
        withCredentials([usernamePassword(
            credentialsId: credentialsId,
            usernameVariable: 'NEXUS_USER',
            passwordVariable: 'NEXUS_PASS'
        )]) {
            def docker = dockerCommand()
            sh """
                set -eux
                echo "\${NEXUS_PASS}" | ${docker} login ${loginHost} -u "\${NEXUS_USER}" --password-stdin
                ${docker} push ${image}:${version}
                ${docker} push ${image}:latest
                ${docker} logout ${loginHost} || true
            """
        }
    } catch (Exception ex) {
        if (ex.message?.contains('Could not find credentials')) {
            error """Push abortado: credencial '${credentialsId}' nao existe no Jenkins.
Crie em Manage Jenkins > Credentials (Username with password).
ID: ${credentialsId}
"""
        }
        throw ex
    }
}

def runRemoteDeploy(String version) {
    def credentialId = env.DEPLOY_CREDENTIAL_ID
    ensureSshpassAvailable()
    try {
        withCredentials([usernamePassword(
            credentialsId: credentialId,
            usernameVariable: 'SSH_USER',
            passwordVariable: 'SSH_PASS'
        )]) {
            sh """
                set -eux
                echo ">>> Deploy SSH: \${SSH_USER}@${env.DEPLOY_HOST} | qrcode-web ${version}"
                export SSHPASS="\${SSH_PASS}"
                sshpass -e ssh \\
                  -p ${env.DEPLOY_PORT} \\
                  -o StrictHostKeyChecking=no \\
                  -o UserKnownHostsFile=/dev/null \\
                  -o PreferredAuthentications=password \\
                  -o PubkeyAuthentication=no \\
                  -o ConnectTimeout=25 \\
                  \${SSH_USER}@${env.DEPLOY_HOST} \\
                  "mkdir -p ${env.DEPLOY_PATH} && cd ${env.DEPLOY_PATH} && sed -i 's/\\r\$//' deploy.sh && chmod +x deploy.sh && ./deploy.sh ${version}"
            """
        }
    } catch (Exception ex) {
        if (ex.message?.contains('Could not find credentials')) {
            error """Deploy abortado: credencial '${credentialId}' nao existe.
Kind: Username with password
ID: ${credentialId}
Username: ec2-user
Host: ${env.DEPLOY_HOST}
"""
        }
        throw ex
    }
}

pipeline {
    agent any

    environment {
        APP_NAME             = 'qrcode-web'
        NEXUS_LOGIN_HOST     = 'adamisrocha.duckdns.org:8082'
        NEXUS_REGISTRY       = 'adamisrocha.duckdns.org:8082/docker-hosted'
        NEXUS_CREDENTIALS_ID = 'nexus-docker-credentials'
        DOCKER_IMAGE         = "${NEXUS_REGISTRY}/qrcode-web"
        DEPLOY_HOST          = '192.168.0.184'
        DEPLOY_PORT          = '22'
        DEPLOY_PATH          = '/opt/qrcode-web/docker'
        DEPLOY_CREDENTIAL_ID = 'granado-monitor-deploy-ssh'
    }

    options {
        buildDiscarder(logRotator(numToKeepStr: '30'))
        disableConcurrentBuilds()
        timeout(time: 45, unit: 'MINUTES')
        timestamps()
    }

    triggers {
        githubPush()
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Info') {
            steps {
                script {
                    env.GIT_COMMIT_SHORT = sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()
                    env.GIT_BRANCH_NAME = sh(script: 'git rev-parse --abbrev-ref HEAD', returnStdout: true).trim()
                    env.IMAGE_VERSION = "1.${env.BUILD_NUMBER}"
                    echo "Imagem: ${DOCKER_IMAGE}:${env.IMAGE_VERSION}"
                    echo "Deploy: ${DEPLOY_HOST}:${DEPLOY_PATH}"
                }
            }
        }

        stage('Build image') {
            steps {
                script {
                    def docker = dockerCommand()
                    sh """
                        set -eux
                        ${docker} version
                        ${docker} build \\
                          --pull \\
                          --build-arg BUILDKIT_INLINE_CACHE=1 \\
                          -t ${DOCKER_IMAGE}:${IMAGE_VERSION} \\
                          -t ${DOCKER_IMAGE}:latest \\
                          -f Dockerfile \\
                          .
                    """
                }
            }
        }

        stage('Verificar imagem') {
            steps {
                script {
                    def docker = dockerCommand()
                    sh """
                        set -eux
                        ${docker} inspect ${DOCKER_IMAGE}:latest >/dev/null
                        ${docker} images ${DOCKER_IMAGE} --format 'table {{.Repository}}\\t{{.Tag}}\\t{{.Size}}'
                        ${docker} run --rm --entrypoint nginx ${DOCKER_IMAGE}:latest -v
                        ${docker} run --rm --entrypoint node ${DOCKER_IMAGE}:latest -v
                        ${docker} run --rm --entrypoint sh ${DOCKER_IMAGE}:latest -c "test -f /app/server/index.js && test -x /app/server/start.sh"
                    """
                }
            }
        }

        stage('Push Nexus') {
            steps {
                script {
                    pushToNexus(env.DOCKER_IMAGE, env.IMAGE_VERSION, env.NEXUS_LOGIN_HOST, env.NEXUS_CREDENTIALS_ID)
                }
            }
        }

        stage('Deploy amazon-server') {
            steps {
                script {
                    runRemoteDeploy(env.IMAGE_VERSION)
                }
            }
        }
    }

    post {
        success {
            echo "qrcode-web ${DOCKER_IMAGE}:${env.IMAGE_VERSION} no Nexus e deployado em ${DEPLOY_HOST}."
        }
        failure {
            echo "Falha no pipeline ${APP_NAME}."
        }
    }
}
