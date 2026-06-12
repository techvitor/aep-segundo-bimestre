package com.aep.helpdesk.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RegistroRequest {

    @NotBlank(message = "Informe o nome.")
    @Size(max = 80, message = "O nome deve ter no maximo 80 caracteres.")
    private String nome;

    @NotBlank(message = "Informe o login.")
    @Size(min = 3, max = 40, message = "O login deve ter entre 3 e 40 caracteres.")
    private String login;

    @NotBlank(message = "Informe a senha.")
    @Size(min = 4, max = 60, message = "A senha deve ter ao menos 4 caracteres.")
    private String senha;

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getLogin() {
        return login;
    }

    public void setLogin(String login) {
        this.login = login;
    }

    public String getSenha() {
        return senha;
    }

    public void setSenha(String senha) {
        this.senha = senha;
    }
}
