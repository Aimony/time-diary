# Time Diary (时间日记)

这是一个基于 React Native 和 Expo 开发的时间日记应用，支持创建、浏览、更新和删除日记。

## 功能特性

- **日记列表**：查看所有日记，按时间倒序排列。
- **日历视图**：在日历上查看有日记的日期。
- **创建日记**：记录时间、内容、地点、图片和标签。
- **数据持久化**：使用 SQLite 本地存储数据，应用重启后数据不丢失。
- **删除功能**：长按列表项可删除日记。

## 项目结构

项目采用 `src` 目录结构进行组织：

```
time-diary/
├── app/                 # Expo Router 路由和页面
│   ├── (tabs)/          # 底部标签栏导航页面
│   └── _layout.tsx      # 根布局
├── src/
│   ├── components/      # UI 组件
│   ├── constants/       # 常量和模拟数据
│   ├── context/         # React Context (状态管理)
│   ├── hooks/           # 自定义 Hooks
│   └── utils/           # 工具函数 (如数据库操作)
└── ...
```

## 开始使用

1.  **安装依赖**

    ```bash
    npm install
    ```

2.  **启动应用**

    ```bash
    npx expo start -c
    ```

    使用 `-c` 参数是为了清除缓存启动，建议在首次启动或修改配置后使用。

## 技术栈

- **React Native**: 移动应用框架
- **Expo**: 开发工具链
- **Expo Router**: 基于文件的路由
- **SQLite**: 本地数据库
- **Gluestack UI**: UI 组件库

## 注意事项

- 请确保开发环境已配置好 Android/iOS 模拟器或连接了真机。
- 本项目使用 SQLite，建议在真机或模拟器上运行，Web 端可能不支持原生 SQLite 模块。
