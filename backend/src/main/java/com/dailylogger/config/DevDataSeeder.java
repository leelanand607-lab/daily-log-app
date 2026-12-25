package com.dailylogger.config;

import com.dailylogger.entity.AuthProvider;
import com.dailylogger.entity.DailyPlan;
import com.dailylogger.entity.DataType;
import com.dailylogger.entity.LogItem;
import com.dailylogger.entity.LogType;
import com.dailylogger.entity.User;
import com.dailylogger.repository.DailyPlanRepository;
import com.dailylogger.repository.LogItemRepository;
import com.dailylogger.repository.LogTypeRepository;
import com.dailylogger.repository.UserRepository;
import com.dailylogger.service.DefaultLogTypeSeeder;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Component
@Profile("dev")
public class DevDataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DevDataSeeder.class);

    private record SeedUser(String name, String email, String password) {
    }

    private static final List<SeedUser> SEED_USERS = List.of(
            new SeedUser("Alex Mercer", "alex@daylog.dev", "password123"),
            new SeedUser("Priya Nair", "priya@daylog.dev", "password123"),
            new SeedUser("Jordan Lee", "jordan@daylog.dev", "password123")
    );

    private final UserRepository userRepository;
    private final LogTypeRepository logTypeRepository;
    private final DailyPlanRepository dailyPlanRepository;
    private final LogItemRepository logItemRepository;
    private final DefaultLogTypeSeeder defaultLogTypeSeeder;
    private final PasswordEncoder passwordEncoder;

    public DevDataSeeder(
            UserRepository userRepository,
            LogTypeRepository logTypeRepository,
            DailyPlanRepository dailyPlanRepository,
            LogItemRepository logItemRepository,
            DefaultLogTypeSeeder defaultLogTypeSeeder,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.logTypeRepository = logTypeRepository;
        this.dailyPlanRepository = dailyPlanRepository;
        this.logItemRepository = logItemRepository;
        this.defaultLogTypeSeeder = defaultLogTypeSeeder;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        for (int i = 0; i < SEED_USERS.size(); i++) {
            SeedUser seed = SEED_USERS.get(i);
            if (userRepository.existsByEmailIgnoreCase(seed.email())) {
                continue;
            }

            User user = userRepository.save(new User(
                    seed.name(),
                    seed.email(),
                    passwordEncoder.encode(seed.password()),
                    AuthProvider.LOCAL,
                    null
            ));
            defaultLogTypeSeeder.seedDefaultsForUser(user);

            // Seed realistic sample activity so Dashboard & Planner have immediate data in dev
            if (i == 0) {
                seedAlexActivity(user);
            } else if (i == 1) {
                seedPriyaActivity(user);
            } else {
                seedJordanActivity(user);
            }

            log.info("Seeded dev dummy user: {} ({})", seed.name(), seed.email());
        }
    }

    private void seedAlexActivity(User user) {
        LogType reading = logTypeRepository.save(new LogType(user, "Reading", DataType.DURATION, false));
        Map<String, LogType> types = byDescription(user);
        LocalDate today = LocalDate.now(ZoneOffset.UTC);

        for (int daysAgo = 6; daysAgo >= 1; daysAgo--) {
            LocalDate d = today.minusDays(daysAgo);
            populateDefaultsForDate(user, types, d);
            addLog(user, types.get("Wakeup"), d, LocalTime.of(6, 30), "06:30");
            addLog(user, types.get("Workout"), d, LocalTime.of(7, 15), String.valueOf(35 + daysAgo * 5));
            addLog(user, types.get("Breakfast"), d, LocalTime.of(8, 15), "Oats & black coffee");
            addLog(user, types.get("Lunch"), d, LocalTime.of(13, 0), "Grilled chicken bowl");
            if (daysAgo % 2 == 0) {
                addLog(user, types.get("Snacks"), d, LocalTime.of(16, 30), "Almonds & apple");
            }
            addLog(user, types.get("Dinner"), d, LocalTime.of(19, 45), "Salmon & greens");
            if (daysAgo != 3) {
                addLog(user, types.get("Sleep Time"), d, LocalTime.of(22, 45), "22:45");
            }
        }

        // Today: 3 done, 4 not done (plus optional Reading added)
        populateDefaultsForDate(user, types, today);
        dailyPlanRepository.save(new DailyPlan(user, reading, today));
        addLog(user, types.get("Wakeup"), today, LocalTime.of(6, 25), "06:25");
        addLog(user, types.get("Workout"), today, LocalTime.of(7, 10), "45");
        addLog(user, types.get("Breakfast"), today, LocalTime.of(8, 10), "Eggs & sourdough toast");
    }

    private void seedPriyaActivity(User user) {
        LogType water = logTypeRepository.save(new LogType(user, "Water Intake", DataType.NUMBER, true));
        Map<String, LogType> types = byDescription(user);
        LocalDate today = LocalDate.now(ZoneOffset.UTC);

        for (int daysAgo = 4; daysAgo >= 1; daysAgo--) {
            LocalDate d = today.minusDays(daysAgo);
            populateDefaultsForDate(user, types, d);
            addLog(user, types.get("Wakeup"), d, LocalTime.of(7, 0), "07:00");
            addLog(user, types.get("Breakfast"), d, LocalTime.of(8, 30), "Idli & sambar");
            addLog(user, types.get("Lunch"), d, LocalTime.of(13, 15), "Dal rice & salad");
            addLog(user, water, d, LocalTime.of(18, 0), String.valueOf(6 + (daysAgo % 3)));
        }

        // Today: 2 done
        populateDefaultsForDate(user, types, today);
        addLog(user, types.get("Wakeup"), today, LocalTime.of(6, 55), "06:55");
        addLog(user, water, today, LocalTime.of(9, 0), "3");
    }

    private void seedJordanActivity(User user) {
        Map<String, LogType> types = byDescription(user);
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        // Clean slate with today's 7 default anchors ready to log
        populateDefaultsForDate(user, types, today);
        addLog(user, types.get("Wakeup"), today, LocalTime.of(7, 45), "07:45");
    }

    private Map<String, LogType> byDescription(User user) {
        return logTypeRepository.findByUserUidOrderByLogTypeIdAsc(user.getUid()).stream()
                .collect(Collectors.toMap(LogType::getDescription, Function.identity(), (a, b) -> a));
    }

    private void populateDefaultsForDate(User user, Map<String, LogType> types, LocalDate date) {
        for (LogType lt : types.values()) {
            if (lt.isDefault()) {
                dailyPlanRepository.save(new DailyPlan(user, lt, date));
            }
        }
    }

    private void addLog(User user, LogType logType, LocalDate date, LocalTime time, String value) {
        if (logType == null) {
            return;
        }
        OffsetDateTime odt = OffsetDateTime.of(date, time, ZoneOffset.UTC);
        logItemRepository.save(new LogItem(logType, value, odt, user));
    }
}
