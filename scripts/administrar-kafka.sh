#!/bin/bash

CONTENEDOR="kafka"
BROKER="localhost:9092"

while true; do
    clear
    echo "======================================"
    echo "       ADMINISTRACION DE KAFKA"
    echo "======================================"
    echo "1. Listar topicos"
    echo "2. Describir un topico"
    echo "3. Crear un topico"
    echo "4. Consultar configuracion"
    echo "5. Cambiar retencion de un topico"
    echo "0. Salir"
    echo "======================================"

    read -p "Seleccione una opcion: " OPCION

    case "$OPCION" in

        1)
            docker exec "$CONTENEDOR" /opt/kafka/bin/kafka-topics.sh \
            --bootstrap-server "$BROKER" --list
            ;;

        2)
            read -p "Nombre del topico: " TOPICO
            docker exec "$CONTENEDOR" /opt/kafka/bin/kafka-topics.sh \
            --bootstrap-server "$BROKER" --describe --topic "$TOPICO"
            ;;

        3)
            read -p "Nombre del nuevo topico: " TOPICO
            docker exec "$CONTENEDOR" /opt/kafka/bin/kafka-topics.sh \
            --bootstrap-server "$BROKER" \
            --create --topic "$TOPICO" \
            --partitions 3 --replication-factor 1
            ;;

        4)
            read -p "Nombre del topico: " TOPICO
            docker exec "$CONTENEDOR" /opt/kafka/bin/kafka-configs.sh \
            --bootstrap-server "$BROKER" \
            --entity-type topics --entity-name "$TOPICO" --describe
            ;;

        5)
            read -p "Nombre del topico: " TOPICO
            read -p "Nueva retencion en milisegundos: " RETENCION

            if [[ "$RETENCION" =~ ^[0-9]+$ ]]; then
                read -p "Confirmar cambio de retencion? (s/n): " CONFIRMAR

                if [[ "$CONFIRMAR" == "s" || "$CONFIRMAR" == "S" ]]; then
                    docker exec "$CONTENEDOR" /opt/kafka/bin/kafka-configs.sh \
                    --bootstrap-server "$BROKER" \
                    --entity-type topics --entity-name "$TOPICO" \
                    --alter --add-config "retention.ms=$RETENCION"
                else
                    echo "Cambio cancelado."
                fi
            else
                echo "Error: ingrese un numero valido."
            fi
            ;;

        0)
            echo "Saliendo del menu..."
            exit 0
            ;;

        *)
            echo "Opcion no valida."
            ;;

    esac

    echo ""
    read -p "Presione ENTER para continuar..."
done