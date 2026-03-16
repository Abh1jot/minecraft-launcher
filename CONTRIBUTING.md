# Contributing to MC Launcher

First off, thank you for considering contributing to MC Launcher! It's people like you that make MC Launcher such a great tool.

Below you'll find guidelines for contributing to this project. We've tried to keep them as simple as possible.

## 1. Where do I go from here?

If you've noticed a bug or have a question, [search the issue tracker](#) to see if someone else in the community has already created a ticket. If not, go ahead and [make one](#)!

## 2. Fork & create a branch

If this is something you think you can fix, then [fork MC Launcher](#) and create a branch with a descriptive name.

A good branch name would be (where issue #325 is the ticket you're working on):

```bash
git checkout -b 325-add-new-modpack-support
```

## 3. Local Development

1. Ensure you have Node.js 18+ and npm 9+ installed.
2. Clone your fork locally.
3. Run `npm install` to install dependencies.
4. Run `npm run dev` to start the Electron application with React Hot Module Replacement (HMR).

The architecture is divided into two main parts:
- `core/` and `electron/`: The Node.js/Electron main process.
- `src/`: The React/Vite renderer process.

## 4. Implement your fix or feature

At this point, you're ready to make your changes. Feel free to ask for help; everyone is a beginner at first.

If you are modifying the UI, please ensure your changes align with the existing TailwindCSS styling and glassmorphism design language found throughout the `src/` directory.

## 5. Testing

Ensure that the application boots properly and your changes don't raise any console errors in the DevTools. 

## 6. Make a Pull Request

At this point, you should switch back to your master branch and make sure it's up to date with MC Launcher's master branch:

```bash
git remote add upstream https://github.com/yourusername/minecraft-launcher.git
git checkout master
git pull upstream master
```

Then update your feature branch from your local copy of master, and push it!

```bash
git checkout 325-add-new-modpack-support
git rebase master
git push --set-upstream origin 325-add-new-modpack-support
```

Finally, go to GitHub and [Make a Pull Request](#). 

## 7. Keeping your Pull Request updated

If a maintainer asks you to "rebase" your PR, they're saying that a lot of code has changed, and that you need to update your branch so it's easier to merge.

## Additional Resources

- [Electron Documentation](https://www.electronjs.org/docs)
- [React Documentation](https://reactjs.org/docs)
- [TailwindCSS Documentation](https://tailwindcss.com/docs)
