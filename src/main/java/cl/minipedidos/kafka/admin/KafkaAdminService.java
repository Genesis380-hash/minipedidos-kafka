
package cl.minipedidos.kafka.admin;

import org.apache.kafka.clients.admin.AdminClient;
import org.apache.kafka.clients.admin.AdminClientConfig;
import org.apache.kafka.clients.admin.Config;
import org.apache.kafka.clients.admin.ConfigEntry;
import org.apache.kafka.clients.admin.TopicDescription;
import org.apache.kafka.common.config.ConfigResource;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class KafkaAdminService {

    @Value("${spring.kafka.bootstrap-servers}")
    private String bootstrapServers;

    private AdminClient crearCliente() {
        Map<String, Object> configuracion = new HashMap<>();

        configuracion.put(
            AdminClientConfig.BOOTSTRAP_SERVERS_CONFIG,
            bootstrapServers
        );

        return AdminClient.create(configuracion);
    }

    public List<String> listarTopicos() throws Exception {
        try (AdminClient cliente = crearCliente()) {
            return cliente.listTopics()
                .names()
                .get()
                .stream()
                .sorted()
                .toList();
        }
    }

    public Map<String, Object> consultarTopico(String nombre)
            throws Exception {

        try (AdminClient cliente = crearCliente()) {

            TopicDescription descripcion = cliente.describeTopics(
                List.of(nombre)
            )
            .allTopicNames()
            .get()
            .get(nombre);

            Map<String, Object> resultado = new HashMap<>();

            resultado.put("nombre", descripcion.name());
            resultado.put("interno", descripcion.isInternal());
            resultado.put(
                "cantidadParticiones",
                descripcion.partitions().size()
            );
            resultado.put("particiones", descripcion.partitions());

            return resultado;
        }
    }

    public Map<String, String> consultarConfiguracion(String nombre)
            throws Exception {

        try (AdminClient cliente = crearCliente()) {

            ConfigResource recurso = new ConfigResource(
                ConfigResource.Type.TOPIC,
                nombre
            );

            Config configuracion = cliente.describeConfigs(
                List.of(recurso)
            )
            .all()
            .get()
            .get(recurso);

            Map<String, String> resultado = new HashMap<>();

            for (ConfigEntry entrada : configuracion.entries()) {
                resultado.put(entrada.name(), entrada.value());
            }

            return resultado;
        }
    }
}
