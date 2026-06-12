#!/usr/bin/env bash
# Roda o Maven deste projeto usando o JDK 17 (sem alterar o Java padrao do sistema).
# Uso:
#   ./run.sh                  -> mvn spring-boot:run
#   ./run.sh clean package    -> mvn clean package
#   ./run.sh <qualquer goal>  -> mvn <qualquer goal>
set -e

export JAVA_HOME="$HOME/.jdks/jdk-17.0.19+10"
export PATH="$JAVA_HOME/bin:$PATH"

echo ">> Usando JAVA_HOME=$JAVA_HOME"
java -version

cd "$(dirname "$0")"

if [ "$#" -eq 0 ]; then
  exec mvn spring-boot:run
else
  exec mvn "$@"
fi
