package com.aep.helpdesk.service;

public class ChamadoNaoEncontradoException extends RuntimeException {

    public ChamadoNaoEncontradoException(Long id) {
        super("Chamado nao encontrado para o numero " + id + ".");
    }
}
