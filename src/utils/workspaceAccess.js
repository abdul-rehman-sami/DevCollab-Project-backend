// True if this user created the workspace, or is one of its members.
// Expects workspace.members to be plain ids (not populated).
function canAccessWorkspace(workspace, userId) {
  const id = String(userId);

  return (
    String(workspace.createdBy) === id ||
    workspace.members.some((memberId) => String(memberId) === id)
  );
}

export default canAccessWorkspace;
