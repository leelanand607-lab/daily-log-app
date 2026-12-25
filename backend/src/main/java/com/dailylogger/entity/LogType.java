package com.dailylogger.entity;

import jakarta.persistence.*;

@Entity
@Table(
        name = "log_type",
        indexes = {
                @Index(name = "idx_log_type_uid", columnList = "uid")
        }
)
public class LogType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "log_type_id")
    private Long logTypeId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "uid", nullable = false)
    private User user;

    @Column(name = "description", nullable = false, length = 120)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "data_type", nullable = false, length = 20)
    private DataType dataType;

    @Column(name = "is_default", nullable = false)
    private boolean isDefault;

    public LogType() {
    }

    public LogType(User user, String description, DataType dataType, boolean isDefault) {
        this.user = user;
        this.description = description;
        this.dataType = dataType;
        this.isDefault = isDefault;
    }

    public Long getLogTypeId() {
        return logTypeId;
    }

    public void setLogTypeId(Long logTypeId) {
        this.logTypeId = logTypeId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public DataType getDataType() {
        return dataType;
    }

    public void setDataType(DataType dataType) {
        this.dataType = dataType;
    }

    public boolean isDefault() {
        return isDefault;
    }

    public void setDefault(boolean aDefault) {
        isDefault = aDefault;
    }
}
