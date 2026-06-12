package com.aep.helpdesk.dto;

public class LoginResponse {

    private String token;
    private String nome;
    private String login;
    private String papel;

    public LoginResponse(String token, String nome, String login, String papel) {
        this.token = token;
        this.nome = nome;
        this.login = login;
        this.papel = papel;
    }

    public String getToken() {
        return token;
    }

    public String getNome() {
        return nome;
    }

    public String getLogin() {
        return login;
    }

    public String getPapel() {
        return papel;
    }
}
