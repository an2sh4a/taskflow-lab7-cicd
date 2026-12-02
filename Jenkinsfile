pipeline {
    agent any

    environment {
        DOCKERHUB_USER = 'an2sh4a'
        IMAGE_NAME     = 'cicd-demo-app'
        K8S_NAMESPACE  = 'cicd-demo'
    }

    stages {
        stage('Checkout') {
            steps {
                git branch: 'main', url: 'https://github.com/an2sh4a/taskflow-lab7-cicd.git'
            }
        }

        stage('Build & Push Image') {
            steps {
                script {
                    def imgTag = "${DOCKERHUB_USER}/${IMAGE_NAME}:${env.BUILD_NUMBER}"
                    def latestTag = "${DOCKERHUB_USER}/${IMAGE_NAME}:latest"

                    withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'DH_USER', passwordVariable: 'DH_PASS')]) {
                        sh """
                            echo "\$DH_PASS" | docker login -u "\$DH_USER" --password-stdin
                            docker build -t ${imgTag} -t ${latestTag} .
                            docker push ${imgTag}
                            docker push ${latestTag}
                        """
                    }
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                sh """
                    export KUBECONFIG=/var/jenkins_home/.kube/config
                    kubectl create namespace ${K8S_NAMESPACE} --dry-run=client -o yaml | kubectl apply -f -
                    kubectl apply -f k8s/deployment.yaml
                    kubectl set image deployment/cicd-demo-app app=${DOCKERHUB_USER}/${IMAGE_NAME}:${env.BUILD_NUMBER} -n ${K8S_NAMESPACE}
                    kubectl rollout status deployment/cicd-demo-app -n ${K8S_NAMESPACE} --timeout=120s
                """
            }
        }
    }

    post {
        success {
            echo "Deployment succeeded for build #${env.BUILD_NUMBER}"
        }
        failure {
            echo "Deployment failed. Check pod logs and events."
        }
    }
}