package com.dailylogger.service;

import com.dailylogger.entity.DataType;
import com.dailylogger.entity.LogType;
import com.dailylogger.entity.User;
import com.dailylogger.repository.LogTypeRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DefaultLogTypeSeeder {

    private record DefaultSeed(String description, DataType dataType) {
    }

    private static final List<DefaultSeed> DEFAULTS = List.of(
            new DefaultSeed("Wakeup", DataType.TIME),
            new DefaultSeed("Workout", DataType.DURATION),
            new DefaultSeed("Breakfast", DataType.TEXT),
            new DefaultSeed("Lunch", DataType.TEXT),
            new DefaultSeed("Snacks", DataType.TEXT),
            new DefaultSeed("Dinner", DataType.TEXT),
            new DefaultSeed("Sleep Time", DataType.TIME)
    );

    private final LogTypeRepository logTypeRepository;

    public DefaultLogTypeSeeder(LogTypeRepository logTypeRepository) {
        this.logTypeRepository = logTypeRepository;
    }

    public void seedDefaultsForUser(User user) {
        List<LogType> defaults = DEFAULTS.stream()
                .map(seed -> new LogType(user, seed.description(), seed.dataType(), true))
                .toList();
        logTypeRepository.saveAll(defaults);
    }
}
