package com.dailylogger.repository;

import com.dailylogger.entity.LogItem;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;

public interface LogItemRepository extends JpaRepository<LogItem, Long> {
    List<LogItem> findByUserUidOrderByTimeDesc(Long uid, Pageable pageable);
    List<LogItem> findByUserUidAndTimeGreaterThanEqualAndTimeLessThanOrderByTimeDesc(
            Long uid, OffsetDateTime startInclusive, OffsetDateTime endExclusive);
    Optional<LogItem> findByLogIdAndUserUid(Long logId, Long uid);
    void deleteByLogTypeLogTypeId(Long logTypeId);
}
