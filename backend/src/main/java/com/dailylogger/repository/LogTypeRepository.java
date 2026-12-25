package com.dailylogger.repository;

import com.dailylogger.entity.LogType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LogTypeRepository extends JpaRepository<LogType, Long> {
    List<LogType> findByUserUidOrderByLogTypeIdAsc(Long uid);
    List<LogType> findByUserUidAndIsDefaultTrueOrderByLogTypeIdAsc(Long uid);
    Optional<LogType> findByLogTypeIdAndUserUid(Long logTypeId, Long uid);
}
