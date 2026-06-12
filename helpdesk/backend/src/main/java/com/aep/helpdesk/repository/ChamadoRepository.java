package com.aep.helpdesk.repository;

import com.aep.helpdesk.model.Chamado;

import java.util.List;
import java.util.Optional;

public interface ChamadoRepository {

    Chamado salvar(Chamado chamado);

    Optional<Chamado> buscarPorId(Long id);

    List<Chamado> listarTodos();

    void remover(Long id);
}
