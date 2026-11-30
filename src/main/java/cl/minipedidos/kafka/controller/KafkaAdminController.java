
package cl.minipedidos.kafka.controller;

import cl.minipedidos.kafka.admin.KafkaAdminService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/kafka")
@CrossOrigin
public class KafkaAdminController {

    private final KafkaAdminService kafkaAdminService;

    public KafkaAdminController(KafkaAdminService kafkaAdminService) {
        this.kafkaAdminService = kafkaAdminService;
    }

    @GetMapping("/topicos")
    public List<String> listarTopicos() throws Exception {
        return kafkaAdminService.listarTopicos();
    }

    @GetMapping("/topicos/{nombre}")
    public Map<String, Object> consultarTopico(
            @PathVariable String nombre) throws Exception {
        return kafkaAdminService.consultarTopico(nombre);
    }

    @GetMapping("/topicos/{nombre}/configuracion")
    public Map<String, String> consultarConfiguracion(
            @PathVariable String nombre) throws Exception {
        return kafkaAdminService.consultarConfiguracion(nombre);
    }
}
