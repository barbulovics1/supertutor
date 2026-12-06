
export default {
  id: "supertutor-eslint-hook",

  async setup(ctx) {
    await ctx.tool.hook("execute.after", async (event) => {
      if (event.status !== "completed") return;

      const editingTools = ["edit", "write", "patch"];

      if (!editingTools.includes(event.tool)) return;

      const process = Bun.spawn(
        ["npm", "run", "lint"],
        {
          cwd: `${ctx.location.directory}/backend`,
          stdout: "pipe",
          stderr: "pipe"
        }
      );

      const [stdout, stderr, exitCode] = await Promise.all([
        new Response(process.stdout).text(),
        new Response(process.stderr).text(),
        process.exited
      ]);

      console.log("[SuperTutor ESLint Hook]");

      if (stdout) console.log(stdout);
      if (stderr) console.error(stderr);

      if (exitCode !== 0) {
        console.error("[SuperTutor] ESLint je zaznal napake.");
      } else {
        console.log("[SuperTutor] ESLint uspešno zaključen.");
      }
    });
  }
};
