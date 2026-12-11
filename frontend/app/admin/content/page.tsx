import AdminContentManager from "@/components/admin-content-manager";
import RoleGuard from "@/components/role-guard";

export default function AdminContentPage() {
    return (
        <RoleGuard role="admin">
            <AdminContentManager />
        </RoleGuard>
    );
}
