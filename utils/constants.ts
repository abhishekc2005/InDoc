import { spring } from "motion/react";

export const pricing_plans = [
    {
        name: "Basic",
        description: "Perfect for occasional use",
        price: 199,
        items: [
            "5 PDF summaries per month",
            "Standard processing speed",
            "Email support"
        ],
        id: 'basic',
        paymentLink: "https://buy.stripe.com/test_00wdRa0em0tWccm5QUd3i00",
        priceId: "price_1UjE8eJCeGtwwfYwiudkzZj2",
    },
    {

        name: "Pro",
        description: "For professionals and teams",
        price: 299,
        items: [
            "Unlimited PDF summaries",
            "Priority processing",
            "24/7 priority support",
            "Markdown Export"
        ],
        id: 'pro',
        paymentLink: "https://buy.stripe.com/test_fZu28s5yGgsU4JU0wAd3i01",
        priceId: "price_1UjECyJCeGtwwfYw2l4MGc5F",

    }
];

export const DEMO_SUMMARY = '# Internship Completed! 🎉\n' +
    '- 🔴 Abhishek Choudhary successfully completed their software development internship at Appzeto, exceeding expectations!\n' +
    '- 📌  A testament to hard work, dedication, and valuable contributions to the team.\n' +
    '\n' +
    '# Document Details\n' +
    '- 📄 Type: Internship Completion Certificate\n' +
    '- 👥 For:  Abhishek Choudhary, Appzeto, Potential Employers\n' +
    '\n' +
    '# Key Highlights\n' +
    '- 🚀 High level of professionalism demonstrated.\n' +
    '- ⭐ Significant contributions to team objectives.\n' +
    '- 🦉 Effective collaboration and task management.\n' +
    '\n' +
    '# Why It Matters\n' +
    "- 🪄 This certificate validates Abhishek's skills and experience, making them a highly desirablee candidate for future employment opportunities.  It showcases their proven ability to contribute meaningfully to a professional setting.\n" +
    '\n' +
    '# Main Points\n' +
    "- 🎯  Abhishek's strong work ethic and dedication were key to their success.\n" +
    "- 🔥  Their contributions significantly supported Appzeto's goals.\n" +
    '- 💥  The certificate serves as a powerful endorsement for future endeavors.\n' +
    '\n' +
    '# Pro Tips\n' +
    '- ⭐  Highlight this certificate prominently on your resume and LinkedIn profile.\n' +
    '- 🌟  Use this as a reference point when discussing your internship experience in interviews.\n' +
    '- ✨  Network with your  contacts for future opportunities.\n' +
    '\n' +
    '# Key Terms to Know\n' +
    '- 📚 Internship: A temporary work experience for gaining practical skills and experience.\n' +
    '- 🔍 Software Development Engineer Intern I: An entry-level position focused on software development.\n' +
    '\n' +
    '# Bottom Line\n' +
    '- 🧠 Abhishek Choudhary is a highly skilled and dedicated individual ready for the next step in their career.\n'


// containerVariants.ts
export const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.2,
            delayChildren: 0.1,
        },
    },
};

// itemVariants.ts
export const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            type: "spring" as const,
            damping: 15,
            stiffness: 50,
            duration: 0.8,
        },
    },
};

// listVariant.ts
export const listVariant = {
    hidden: { opacity: 0, x: -20 },
    visible: {
        opacity: 1,
        x: 0,
        transition: {
            type: "spring" as const,
            stiffness: 100, // ✅ spelling corrected
        },
    },
};


export const buttonVariants = {
    hover: {
        scale: 1.05,
        transition: {
            type: "spring",
            stiffness: 300,
            damping: 20,
        },
    },
};