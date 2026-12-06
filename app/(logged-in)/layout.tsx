import UpgradeRequired from "@/components/common/upgrade-required";
import WorkspaceShell from "@/components/common/workspace-shell";
import { hasActivePlan } from "@/lib/user";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function Layout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await currentUser();

    if (!user) {
        redirect("/sign-in");
    }

    const email = user.emailAddresses?.[0]?.emailAddress ?? "";
    const hasActiveSubscription = email ? await hasActivePlan(email) : false;

    if (!hasActiveSubscription) {
        return <UpgradeRequired />;
    }

    return <WorkspaceShell>{children}</WorkspaceShell>;
}
