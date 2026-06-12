package com.aep.helpdesk.dto;

import com.aep.helpdesk.model.StatusChamado;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

public class AtualizaChamadoRequest {

    @NotNull(message = "O status e obrigatorio.")
    private StatusChamado status;

    private String responsavel;

    private String notaResponsavel;

    private LocalDate previsaoFechamento;

    public StatusChamado getStatus() {
        return status;
    }

    public void setStatus(StatusChamado status) {
        this.status = status;
    }

    public String getResponsavel() {
        return responsavel;
    }

    public void setResponsavel(String responsavel) {
        this.responsavel = responsavel;
    }

    public String getNotaResponsavel() {
        return notaResponsavel;
    }

    public void setNotaResponsavel(String notaResponsavel) {
        this.notaResponsavel = notaResponsavel;
    }

    public LocalDate getPrevisaoFechamento() {
        return previsaoFechamento;
    }

    public void setPrevisaoFechamento(LocalDate previsaoFechamento) {
        this.previsaoFechamento = previsaoFechamento;
    }
}
