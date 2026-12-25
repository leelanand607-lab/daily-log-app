package com.dailylogger.repository;

import com.dailylogger.entity.DailyPlan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyPlanRepository extends JpaRepository<DailyPlan, Long> {
    List<DailyPlan> findByUserUidAndPlanDateOrderByPlanIdAsc(Long uid, LocalDate planDate);
    List<DailyPlan> findByUserUidAndPlanDateBetweenOrderByPlanDateAscPlanIdAsc(Long uid, LocalDate start, LocalDate end);
    Optional<DailyPlan> findByPlanIdAndUserUid(Long planId, Long uid);
    Optional<DailyPlan> findByUserUidAndLogTypeLogTypeIdAndPlanDate(Long uid, Long logTypeId, LocalDate planDate);
    boolean existsByUserUidAndPlanDate(Long uid, LocalDate planDate);
    void deleteByLogTypeLogTypeId(Long logTypeId);
}
