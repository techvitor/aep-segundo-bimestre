package com.aep.helpdesk.service;

import com.aep.helpdesk.dto.AtualizaChamadoRequest;
import com.aep.helpdesk.dto.NovoChamadoRequest;
import com.aep.helpdesk.dto.ResumoChamados;
import com.aep.helpdesk.model.Chamado;
import com.aep.helpdesk.model.Prioridade;
import com.aep.helpdesk.model.StatusChamado;
import com.aep.helpdesk.repository.ChamadoRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
public class ChamadoService {

    private final ChamadoRepository repository;

    public ChamadoService(ChamadoRepository repository) {
        this.repository = repository;
    }

    public Chamado abrir(NovoChamadoRequest request) {
        Chamado chamado = new Chamado();
        chamado.setTitulo(request.getTitulo().trim());
        chamado.setDescricao(request.getDescricao().trim());
        chamado.setPrioridade(request.getPrioridade());
        chamado.setStatus(StatusChamado.ABERTO);
        chamado.setAnonimo(request.isAnonimo());
        chamado.setCpfSolicitante(request.isAnonimo() ? null : request.getCpfSolicitante());
        chamado.setDataAbertura(LocalDate.now());
        return repository.salvar(chamado);
    }

    public Chamado atualizar(Long id, AtualizaChamadoRequest request) {
        Chamado chamado = buscarObrigatorio(id);
        chamado.setStatus(request.getStatus());
        chamado.setResponsavel(request.getResponsavel());
        chamado.setNotaResponsavel(request.getNotaResponsavel());
        chamado.setPrevisaoFechamento(request.getPrevisaoFechamento());

        if (request.getStatus() == StatusChamado.FECHADO) {
            if (chamado.getDataFechamento() == null) {
                chamado.setDataFechamento(LocalDate.now());
            }
        } else {
            chamado.setDataFechamento(null);
        }
        return repository.salvar(chamado);
    }

    public Chamado buscarObrigatorio(Long id) {
        return repository.buscarPorId(id)
                .orElseThrow(() -> new ChamadoNaoEncontradoException(id));
    }

    public List<Chamado> listar(String termo) {
        return repository.listarTodos().stream()
                .filter(chamado -> correspondeAoTermo(chamado, termo))
                .sorted(Comparator.comparing(Chamado::getId).reversed())
                .toList();
    }

    public ResumoChamados resumir() {
        List<Chamado> todos = repository.listarTodos();
        long abertos = contarPorStatus(todos, StatusChamado.ABERTO);
        long emAndamento = contarPorStatus(todos, StatusChamado.EM_ANDAMENTO);
        long fechados = contarPorStatus(todos, StatusChamado.FECHADO);

        Map<Prioridade, Long> porPrioridade = new EnumMap<>(Prioridade.class);
        for (Prioridade prioridade : Prioridade.values()) {
            long quantidade = todos.stream()
                    .filter(c -> c.getPrioridade() == prioridade)
                    .count();
            porPrioridade.put(prioridade, quantidade);
        }
        return new ResumoChamados(abertos, emAndamento, fechados, porPrioridade);
    }

    private long contarPorStatus(List<Chamado> chamados, StatusChamado status) {
        return chamados.stream().filter(c -> c.getStatus() == status).count();
    }

    private boolean correspondeAoTermo(Chamado chamado, String termo) {
        if (termo == null || termo.isBlank()) {
            return true;
        }
        String alvo = termo.toLowerCase();
        return String.valueOf(chamado.getId()).contains(alvo)
                || (chamado.getTitulo() != null
                && chamado.getTitulo().toLowerCase().contains(alvo))
                || (chamado.getDescricao() != null
                && chamado.getDescricao().toLowerCase().contains(alvo));
    }
}
