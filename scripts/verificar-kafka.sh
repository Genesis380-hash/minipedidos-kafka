#!/bin/bash

CONTENEDOR="kafka"
BROKER="localhost:9092"
PARTITIONS=3
REPLICAS=1
RETENCION=604800000

ERRORES=0

echo "=================================="
echo "   VERIFICACION DE KAFKA"
echo "=================================="

# Verificar contenedor
if docker inspect "$CONTENEDOR" >/dev/null 2>&1; then
    echo "[OK] Contenedor Kafka existe"
else
    echo "[ERROR] No se encuentra el contenedor Kafka"
    ERRORES=$((ERRORES + 1))
fi

# Verificar broker
if docker exec "$CONTENEDOR" /opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server "$BROKER" >/dev/null 2>&1; then
    echo "[OK] Broker disponible"
else
    echo "[ERROR] Broker no disponible"
    ERRORES=$((ERRORES + 1))
fi

# Verificar topicos
for TOPICO in pedidos-creados pedidos-alertas; do
    echo ""
    echo "Verificando: $TOPICO"

    RESULTADO=$(docker exec "$CONTENEDOR" /opt/kafka/bin/kafka-topics.sh --bootstrap-server "$BROKER" --describe --topic "$TOPICO" 2>/dev/null)

    if [ -z "$RESULTADO" ]; then
        echo "[ERROR] No se pudo consultar el topico"
        ERRORES=$((ERRORES + 1))
        continue
    fi

    echo "$RESULTADO"

    if echo "$RESULTADO" | grep -q "PartitionCount: $PARTITIONS"; then
        echo "[OK] Particiones correctas"
    else
        echo "[ERROR] Cantidad de particiones incorrecta"
        ERRORES=$((ERRORES + 1))
    fi

   if echo "$RESULTADO" | grep -q "ReplicationFactor: $REPLICAS"; then
        echo "[OK] Factor de replicacion correcto"
    else
        echo "[ERROR] Factor de replicacion incorrecto"
        ERRORES=$((ERRORES + 1))
    fi

    CONFIG=$(docker exec "$CONTENEDOR" /opt/kafka/bin/kafka-configs.sh --bootstrap-server "$BROKER" --entity-type topics --entity-name "$TOPICO" --describe 2>/dev/null)

    if echo "$CONFIG" | grep -q "retention.ms=$RETENCION"; then
        echo "[OK] Retencion de 7 dias"
    else
        echo "[ERROR] Retencion incorrecta"
        ERRORES=$((ERRORES + 1))
    fi
done

echo ""
echo "=================================="
if [ "$ERRORES" -eq 0 ]; then
    echo "RESULTADO: TODAS LAS VERIFICACIONES OK"
else
    echo "RESULTADO: $ERRORES ERROR(ES) ENCONTRADO(S)"
fi
echo "=================================="