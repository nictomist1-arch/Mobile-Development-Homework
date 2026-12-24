# Домашние задания — разработка мобильных приложений

## 1–2: Android Studio / SDK / самостоятельный проект
[StarPatrol](https://github.com/nictomist1-arch/StarPatrol) — самостоятельная мини-игра Kotlin/Android Canvas. Исходники, команды сборки и два настоящих снимка эмулятора содержатся в существующем репозитории. Для установки на физический телефон: Android Studio → открыть StarPatrol → выбрать реальное устройство после USB-отладки → Run. Эмулятор не заменяет требуемый в первом задании телефон.

## 3: первый запуск Expo
Папка 03-expo-starter: счётчик на React Native. Компонент — функция, возвращающая элементы интерфейса. useState хранит счёт. StyleSheet создаёт стили компонентов. index.js регистрирует App как точку входа. Node.js запускает npm и Metro bundler (Expo CLI). Expo Go загружает JS-бандл по QR; компьютер и телефон должны быть в одной сети.
Документация: https://docs.expo.dev/tutorial/introduction/ и https://reactnative.dev/docs/getting-started.

## 4: практические приложения по Proglib
Выбраны два упражнения из [подборки Proglib](https://proglib.io/p/react-native-tutorials). Второе — ToDo вместо Hasura, как разрешено заданием; нет внешней БД или сложной регистрации.
- 01-redux-game: Panda Guard, по идее «Как создать простую игру на Expo, React Native и Redux». Случайные клетки, таймер 30 секунд, 4 ошибки, панды — запретные цели, Redux Toolkit хранит состояние, reducer обрабатывает действия.
- 02-todo: Clarity, ранее разработанный React Native/Expo ToDo; добавление, выполнение, удаление, фильтры, локальное сохранение через AsyncStorage. Исходник взят из собственного опубликованного [Clarity](https://github.com/nictomist1-arch/Clarity). Снимок todo-expo-previous.png — фактический предыдущий запуск Expo Go на эмуляторе, не новый запуск.

Обе программы адаптированы под современный Expo SDK. Исходные учебные статьи 2018 года использовали устаревшие версии библиотек. Зависимости устанавливаются из корня:

    npm ci
    npm run start -w 01-redux-game
    npm run start -w 02-todo
    npm run start -w 03-expo-starter

Выбрать нужную команду и открыть Expo Go по QR. Для веба использовать npm run game, npm run todo, npm run starter. Скриншоты находятся в screenshots. Папки build, node_modules и локальные конфиги исключены.
