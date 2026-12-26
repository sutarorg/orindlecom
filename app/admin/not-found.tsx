import {
  AdminButton,
  AdminEmpty,
  AdminPageHeader,
} from "@/components/admin-ui";
export default function AdminNotFound() {
  return (
    <>
      <AdminPageHeader
        title="Page not found"
        description="This admin page does not exist."
      />
      <AdminEmpty
        title="This page isn’t available"
        description="Return to the admin overview to continue."
      >
        <AdminButton href="/admin">Back to overview</AdminButton>
      </AdminEmpty>
    </>
  );
}
