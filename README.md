# Focus Flow

A minimal Pomodoro timer app with integrated task management. Stay focused, track your progress, and build streaks.

## Features

- **Pomodoro Timer**: 25-minute focus sessions, 5-minute short breaks, 15-minute long breaks
- **Task Management**: Add, track, and mark tasks complete
- **Session Tracking**: Count focus sessions completed per day
- **Streak Counter**: Build and maintain daily focus streaks
- **Audio Feedback**: Gentle chime notification when sessions complete
- **Persistent Storage**: All data saved locally to your browser

## How to Use

1. **Start a Focus Session**: Click the "Start" button to begin a 25-minute focus session
2. **Switch Modes**: Use the mode buttons to switch between Focus, Short Break, and Long Break
3. **Manage Tasks**: Add tasks in the task section to stay on track
4. **Mark Complete**: Click the checkbox to mark tasks complete, or click the task name to set it as active
5. **Track Progress**: Watch your daily session count and streak counter update in real-time

## Development

### Project Structure

```
focus-flow/
├── index.html      # App structure and layout
├── script.js       # Timer logic and state management
├── style.css       # Styling and animations
└── README.md       # This file
```

### Technologies

- Vanilla JavaScript (no frameworks)
- CSS Grid & Flexbox for layout
- Web Audio API for notifications
- LocalStorage for persistence

### Running Locally

Simply open `index.html` in your browser. No build step or server required.

## Tips for Effectiveness

- Use the tasks feature to break work into focused sprints
- Respect the break times—they help prevent burnout
- Build a streak by completing at least one focus session daily
- Experiment with different session lengths to find what works for you

## License

MIT
