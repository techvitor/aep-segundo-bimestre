package com.aep.helpdesk.repository;

import com.aep.helpdesk.model.Chamado;
import com.aep.helpdesk.model.Prioridade;
import com.aep.helpdesk.model.StatusChamado;
import jakarta.annotation.PostConstruct;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Repository
public class InMemoryChamadoRepository implements ChamadoRepository {

    private final Map<Long, Chamado> dados = new ConcurrentHashMap<>();
    private final AtomicLong sequencia = new AtomicLong(0);

    @Override
    public Chamado salvar(Chamado chamado) {
        if (chamado.getId() == null) {
            chamado.setId(sequencia.incrementAndGet());
        }
        dados.put(chamado.getId(), chamado);
        return chamado;
    }

    @Override
    public Optional<Chamado> buscarPorId(Long id) {
        return Optional.ofNullable(dados.get(id));
    }

    @Override
    public List<Chamado> listarTodos() {
        return new ArrayList<>(dados.values());
    }

    @Override
    public void remover(Long id) {
        dados.remove(id);
    }

    @PostConstruct
    void popularDadosIniciais() {
        Chamado c1 = new Chamado();
        c1.setTitulo("Sistema de login fora do ar");
        c1.setDescricao("Nao consigo acessar o portal desde ontem a noite.");
        c1.setPrioridade(Prioridade.ALTA);
        c1.setStatus(StatusChamado.ABERTO);
        c1.setAnonimo(false);
        c1.setCpfSolicitante("123.456.789-00");
        c1.setResponsavel("Arthur");
        c1.setDataAbertura(LocalDate.of(2026, 5, 14));
        c1.setPrevisaoFechamento(LocalDate.of(2026, 5, 30));
        salvar(c1);

        Chamado c2 = new Chamado();
        c2.setTitulo("Lentidao ao gerar relatorios");
        c2.setDescricao("Os relatorios mensais demoram mais de cinco minutos.");
        c2.setPrioridade(Prioridade.MEDIA);
        c2.setStatus(StatusChamado.EM_ANDAMENTO);
        c2.setAnonimo(false);
        c2.setCpfSolicitante("987.654.321-00");
        c2.setResponsavel("Vitor");
        c2.setNotaResponsavel("Investigando consulta lenta no modulo de relatorios.");
        c2.setDataAbertura(LocalDate.of(2026, 5, 10));
        c2.setPrevisaoFechamento(LocalDate.of(2026, 6, 1));
        salvar(c2);

        Chamado c3 = new Chamado();
        c3.setTitulo("Erro ao anexar arquivos");
        c3.setDescricao("Anexos acima de 2MB retornam erro 500.");
        c3.setPrioridade(Prioridade.BAIXA);
        c3.setStatus(StatusChamado.FECHADO);
        c3.setAnonimo(true);
        c3.setResponsavel("Arthur");
        c3.setNotaResponsavel("Limite de upload ajustado para 10MB.");
        c3.setDataAbertura(LocalDate.of(2026, 5, 15));
        c3.setDataFechamento(LocalDate.of(2026, 5, 30));
        salvar(c3);
    }
}
