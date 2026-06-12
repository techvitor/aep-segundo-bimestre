package com.aep.helpdesk.dto;

import com.aep.helpdesk.model.Prioridade;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class NovoChamadoRequest {

    @NotBlank(message = "O titulo do chamado e obrigatorio.")
    @Size(max = 120, message = "O titulo deve ter no maximo 120 caracteres.")
    private String titulo;

    @NotBlank(message = "A descricao do chamado e obrigatoria.")
    private String descricao;

    @NotNull(message = "A prioridade e obrigatoria.")
    private Prioridade prioridade;

    private boolean anonimo;

    private String cpfSolicitante;

    public String getTitulo() {
        return titulo;
    }

    public void setTitulo(String titulo) {
        this.titulo = titulo;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public Prioridade getPrioridade() {
        return prioridade;
    }

    public void setPrioridade(Prioridade prioridade) {
        this.prioridade = prioridade;
    }

    public boolean isAnonimo() {
        return anonimo;
    }

    public void setAnonimo(boolean anonimo) {
        this.anonimo = anonimo;
    }

    public String getCpfSolicitante() {
        return cpfSolicitante;
    }

    public void setCpfSolicitante(String cpfSolicitante) {
        this.cpfSolicitante = cpfSolicitante;
    }
}
