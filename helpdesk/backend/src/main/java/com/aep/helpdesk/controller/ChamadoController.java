package com.aep.helpdesk.controller;

import com.aep.helpdesk.dto.AtualizaChamadoRequest;
import com.aep.helpdesk.dto.NovoChamadoRequest;
import com.aep.helpdesk.dto.ResumoChamados;
import com.aep.helpdesk.model.Chamado;
import com.aep.helpdesk.service.ChamadoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/chamados")
public class ChamadoController {

    private final ChamadoService service;

    public ChamadoController(ChamadoService service) {
        this.service = service;
    }

    @GetMapping
    public List<Chamado> listar(@RequestParam(required = false) String busca) {
        return service.listar(busca);
    }

    @GetMapping("/{id}")
    public Chamado detalhar(@PathVariable Long id) {
        return service.buscarObrigatorio(id);
    }

    @GetMapping("/resumo")
    public ResumoChamados resumo() {
        return service.resumir();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Chamado abrir(@Valid @RequestBody NovoChamadoRequest request) {
        return service.abrir(request);
    }

    @PutMapping("/{id}")
    public Chamado atualizar(@PathVariable Long id,
                             @Valid @RequestBody AtualizaChamadoRequest request) {
        return service.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        service.buscarObrigatorio(id);
        return ResponseEntity.noContent().build();
    }
}
