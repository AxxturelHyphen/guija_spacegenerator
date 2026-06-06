import Link from "next/link"

export default function Home() {
  return (
    <main className="grid min-h-screen place-items-center bg-[#171514] p-6 text-[#dfdad5]">
      <section className="max-w-xl border border-white/12 bg-black/20 p-6">
        <p className="font-mono text-xs uppercase text-[#d49653]">Guija SpaceType</p>
        <h1 className="mt-2 text-4xl font-semibold">Kinetic typography generator</h1>
        <p className="mt-3 text-sm leading-relaxed text-[#b6ab9c]">
          A local browser-only canvas tool for animated type scenes, transparent PNG frames,
          PNG sequences, WebM loops, JSON presets, and generated React snippets.
        </p>
        <Link
          className="mt-5 inline-flex border border-[#d8cbb8] px-4 py-2 font-mono text-xs uppercase text-[#d8cbb8] transition hover:bg-[#d8cbb8] hover:text-[#171514]"
          href="/tools/kinetic-type"
        >
          Open tool
        </Link>
      </section>
    </main>
  )
}
