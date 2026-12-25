package com.dailylogger.entity;

import jakarta.persistence.*;

import java.time.OffsetDateTime;

@Entity
@Table(
        name = "log_items",
        indexes = {
                @Index(name = "idx_log_items_uid_time", columnList = "uid, \"time\"")
        }
)
public class LogItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "log_id")
    private Long logId;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "log_type_id", nullable = false)
    private LogType logType;

    @Column(name = "\"value\"", columnDefinition = "TEXT")
    private String value;

    @Column(name = "\"time\"", nullable = false)
    private OffsetDateTime time;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "uid", nullable = false)
    private User user;

    public LogItem() {
    }

    public LogItem(LogType logType, String value, OffsetDateTime time, User user) {
        this.logType = logType;
        this.value = value;
        this.time = time;
        this.user = user;
    }

    public Long getLogId() {
        return logId;
    }

    public void setLogId(Long logId) {
        this.logId = logId;
    }

    public LogType getLogType() {
        return logType;
    }

    public void setLogType(LogType logType) {
        this.logType = logType;
    }

    public String getValue() {
        return value;
    }

    public void setValue(String value) {
        this.value = value;
    }

    public OffsetDateTime getTime() {
        return time;
    }

    public void setTime(OffsetDateTime time) {
        this.time = time;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}
