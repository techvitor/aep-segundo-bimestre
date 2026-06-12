package com.aep.helpdesk.model;

public enum Papel {
    GESTOR("Gestor"),
    USUARIO("Usuario");

    private final String descricao;

    Papel(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }
}
