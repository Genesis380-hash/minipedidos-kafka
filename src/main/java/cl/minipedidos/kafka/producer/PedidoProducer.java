
package cl.minipedidos.kafka.producer;

import cl.minipedidos.kafka.model.Pedido;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Service
public class PedidoProducer {

    private static final String TOPICO = "pedidos-creados";

    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public PedidoProducer(
            KafkaTemplate<String, String> kafkaTemplate,
            ObjectMapper objectMapper) {
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
    }

    public void enviarPedido(Pedido pedido) {

        try {
            String mensaje = objectMapper.writeValueAsString(pedido);

            kafkaTemplate.send(TOPICO, mensaje)
                .whenComplete((resultado, error) -> {
                    if (error != null) {
                        System.err.println(
                            "Error enviando pedido a Kafka: "
                            + error.getMessage()
                        );
                    } else {
                        System.out.println(
                            "Pedido enviado a Kafka. Partición: "
                            + resultado.getRecordMetadata().partition()
                            + ", Offset: "
                            + resultado.getRecordMetadata().offset()
                        );
                    }
                });

        } catch (JsonProcessingException e) {
            throw new RuntimeException(
                "Error al convertir el pedido a JSON", e
            );
        }
    }
}
