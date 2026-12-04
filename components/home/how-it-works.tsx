import { BrainCircuit, FileText, MoveRight } from "lucide-react";
import { ReactNode } from "react";
import { MotionDiv, MotionH2, MotionH3 } from "../common/motion-wrapper";
import { itemVariants, listVariant } from "@/utils/constants";

export default function HowItWorkSection() {

    type Step = {
        icon: ReactNode;
        label: string;
        description: string;
    }

    const steps: Step[] = [
        {
            icon: <FileText size={64} strokeWidth={1.5} />,
            label: "Fast Performance",
            description: "Lightning-fast loading times and optimized "
        },
        {
            icon: <BrainCircuit size={64} strokeWidth={1.5} />,
            label: "Secure & Reliable",
            description: "Enterprise-grade security with 99.9% uptime guarantee."
        },
        {
            icon: <FileText size={64} strokeWidth={1.5} />,
            label: "Mobile Responsive",
            description: "Fully responsive design that looks great on all devices. "
        }
    ];


    return <section className="relative overflow-hidden bg-gray-50">
        <div className="py-12 lg:py-24 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 ">

            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 transform-gpu overflow-hidden blur-3xl"
            >
                <div
                    className="inline-style  relative left-[calc(50%+3rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 bg-linear-to-br from-emerald-500 via-teal-500 to-cyan-500 opacity-30 sm:left-[calc(50%+36rem)] sm:w-[72.1875rem]"

                />
            </div>


            <div className="text-center mb-16">
                <MotionH2
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}


                    className="font-bold text-xl uppercase mb-4 text-rose-500 ">How it works</MotionH2>
                <MotionH3
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}

                    className="font-bold 3xl max-w-2xl mx-auto">Transform any PDF into an easy-to-digest summary in three simple steps</MotionH3>
            </div>

            <div
                className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto relative ">
                {
                    steps.map((step, idx) => (

                        <MotionDiv
                            key={idx}
                            initial={{ opacity: 0, y: 50 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: idx * 0.2 }}


                            className="relative flex items-stretch">
                            <StepItem key={idx} {...step} />

                            {idx < steps.length - 1 &&

                                (
                                    <div
                                        className=" hidden md:block top-1/2 -right-4 -transform absolute translate-y-1/2 z-10 ">
                                        <MoveRight size={32} strokeWidth={1}
                                            className="text-rose-400">

                                        </MoveRight>
                                    </div>

                                )
                            }
                        </MotionDiv>

                    ))
                }

            </div>


        </div>

    </section>
}


function StepItem({ icon, label, description }: any) {
    return <div className="relative p-6 rounded-2xl bg-white/5 backdrop-blur-xs border border-white/10 hover:border-rose-500/50 transition-colors group w-full ">

        <div className="flex flex-col gap-4 h-ful">
            <div className="flex items-center justify-center h-24 w-24 mx-auto rounded-2xl bg-linear-to-br from-rose-500/10 to-transparent group-hover:from-rose-500/20 transition-colors">
                <div className="text-rose-500">{icon}</div>
            </div>

        </div>

        <div className="flex flex-col flex-1 gap-1 justify-between">
            <h4 className="text-center font-bold text-xl ">{label}</h4>
            <p className="text-center text-gray-600 text-sm">{description}</p>
        </div>

    </div>

}