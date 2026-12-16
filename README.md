# spark-backdrop

A Claude Code mod that draws a dim, dotted Claude-style spark (starburst) in the background of the terminal, like the idle logo in OpenAI's Codex CLI. The logo is drawn with braille dots in a dark orange, centered in the window, and gets slightly brighter while Claude is working.

Unofficial fan mod. Not made or endorsed by Anthropic. The spark is an original drawing, not Anthropic's logo file.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install spark-backdrop --marketplace HeyImBG/spark-backdrop
```

Answer `y` to add the marketplace, then pick a scope.

From a shell:

```
claude plugin install spark-backdrop --marketplace HeyImBG/spark-backdrop
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace with `HeyImBG/spark-backdrop`, then Add plugin.

## Notes

- Shows only in Claude Code's fullscreen terminal layout (it uses the `Underlay` layer).
- Draws only in empty cells: text, borders and the prompt always stay on top. Hidden while a dialog is open.
- Not drawn in windows smaller than 30x12.
