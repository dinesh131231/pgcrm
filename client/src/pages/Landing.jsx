import { Link } from 'react-router'
import { useAuthStore } from '../store/authStore'
import { HOME } from '../routes/roles'


const roles = [
    ['PG owners', 'Keep track of rooms, beds, tenants, rent and complaints.'],
    ['Tenants', 'Check your rent and raise a complaint when something needs fixing.'],
    ['Admins', 'Manage the PG owners on the platform.'],
]

// Sample picture of room occupancy, not live data
const rooms = [['101', 3, 3], ['102', 2, 1], ['103', 3, 2], ['201', 2, 2], ['202', 4, 1], ['203', 1, 0]]

const gold = 'rounded-full bg-linear-to-r from-amber-300 to-orange-400 font-semibold text-slate-950 transition hover:brightness-110'

export default function Landing() {
    const user = useAuthStore((s) => s.user)
    const to = user ? HOME[user.role] : '/login'
    const label = user ? 'Open dashboard' : 'Log in'

    return (
        <div className="min-h-screen bg-[#060d14] text-slate-100">
            <div className="relative isolate">
                <div
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(255,190,80,0.55),rgba(214,120,30,0.25)_30%,transparent_60%),radial-gradient(ellipse_at_bottom_right,rgba(59,86,112,0.65),transparent_65%),linear-gradient(to_bottom,#14171b,#0f2030_55%,#060d14)]"
                />
                <div className="absolute inset-0 -z-10 bg-linear-to-r from-[#060d14]/90 via-[#060d14]/65 to-[#060d14]/30" />
                <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-linear-to-t from-[#060d14]" />

                <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
                    <strong className="text-xl">PG CRM</strong>
                    <Link to={to} className={`${gold} px-5 py-2`}>{label}</Link>
                </header>

                <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-28">
                    <div className="space-y-6">
                        <h1 className="text-4xl font-bold leading-tight md:text-6xl">
                            Know which bed is free and whose rent is due
                        </h1>
                        <p className="text-lg text-slate-200">One place to run your paying guest accommodation.</p>
                        <Link to={to} className={`${gold} inline-block px-8 py-3`}>{label}</Link>
                    </div>

                    <figure className="rounded-2xl border border-white/15 bg-[#0b1824]/70 p-5 shadow-2xl backdrop-blur-md">
                        <div className="grid grid-cols-3 gap-3">
                            {rooms.map(([no, beds, taken]) => (
                                <div key={no} className="space-y-2 rounded-lg bg-white/5 p-3">
                                    <span className="text-sm">Room {no}</span>
                                    <div className="flex flex-wrap gap-1">
                                        {Array.from({ length: beds }, (_, i) => (
                                            <i key={i} className={`size-3.5 rounded-sm border-2 border-amber-300 ${i < taken ? 'bg-amber-300' : ''}`} />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <figcaption className="mt-4 text-sm text-slate-300">
                            Sample view: filled squares are occupied beds.
                        </figcaption>
                    </figure>
                </section>
            </div>

            <section className="mx-auto grid max-w-6xl gap-5 px-5 py-12 md:grid-cols-3">
                {roles.map(([name, text]) => (
                    <div key={name} className="rounded-2xl border border-slate-700 bg-[#0f2030] p-6 transition hover:border-amber-300">
                        <h2 className="mb-2 text-xl font-semibold text-amber-300">{name}</h2>
                        <p className="text-slate-300">{text}</p>
                    </div>
                ))}
            </section>
        </div>
    )
}