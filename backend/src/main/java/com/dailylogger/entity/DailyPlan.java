package com.dailylogger.entity;

import jakarta.persistence.*;

import java.time.LocalDate;

@Entity
@Table(
        name = "daily_plan",
        uniqueConstraints = {
                @UniqueConstraint(name = "uq_daily_plan_user_type_date", columnNames = {"uid", "log_type_id", "plan_date"})
        },
        indexes = {
                @Index(name = "idx_daily_plan_uid_date", columnList = "uid, plan_date")
        }
)
public class DailyPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "plan_id")
    private Long planId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "uid", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "log_type_id", nullable = false)
    private LogType logType;

    @Column(name = "plan_date", nullable = false)
    private LocalDate planDate;

    public DailyPlan() {
    }

    public DailyPlan(User user, LogType logType, LocalDate planDate) {
        this.user = user;
        this.logType = logType;
        this.planDate = planDate;
    }

    public Long getPlanId() {
        return planId;
    }

    public void setPlanId(Long planId) {
        this.planId = planId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public LogType getLogType() {
        return logType;
    }

    public void setLogType(LogType logType) {
        this.logType = logType;
    }

    public LocalDate getPlanDate() {
        return planDate;
    }

    public void setPlanDate(LocalDate planDate) {
        this.planDate = planDate;
    }
}
