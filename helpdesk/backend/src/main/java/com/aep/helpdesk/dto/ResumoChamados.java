package com.aep.helpdesk.dto;

import com.aep.helpdesk.model.Prioridade;

import java.util.Map;

public class ResumoChamados {

    private long abertos;
    private long emAndamento;
    private long fechados;
    private long total;
    private Map<Prioridade, Long> porPrioridade;

    public ResumoChamados(long abertos, long emAndamento, long fechados,
                          Map<Prioridade, Long> porPrioridade) {
        this.abertos = abertos;
        this.emAndamento = emAndamento;
        this.fechados = fechados;
        this.total = abertos + emAndamento + fechados;
        this.porPrioridade = porPrioridade;
    }

    public long getAbertos() {
        return abertos;
    }

    public long getEmAndamento() {
        return emAndamento;
    }

    public long getFechados() {
        return fechados;
    }

    public long getTotal() {
        return total;
    }

    public Map<Prioridade, Long> getPorPrioridade() {
        return porPrioridade;
    }
}
