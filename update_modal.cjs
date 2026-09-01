const fs = require('fs');
let code = fs.readFileSync('src/components/ContributorsView.tsx', 'utf8');

// Insert useEffect
const useEffectStr = `
  React.useEffect(() => {
    if (editingContributor) {
      setNewName(editingContributor.name);
      setNewPhone(editingContributor.phone);
      setNewEmail(editingContributor.email || '');
      setNewLocation(editingContributor.location || '');
      setNewCategory(editingContributor.category);
      setNewPledgedAmount(editingContributor.pledgedAmount.toString());
      setNewNotes(editingContributor.notes || '');
    } else {
      setNewName('');
      setNewPhone('');
      setNewEmail('');
      setNewLocation('');
      setNewCategory('Friends');
      setNewPledgedAmount('');
      setNewNotes('');
    }
  }, [editingContributor]);
`;

code = code.replace("  const [duplicateWarning, setDuplicateWarning] = useState(false);", "  const [duplicateWarning, setDuplicateWarning] = useState(false);\n" + useEffectStr);

// Change the modal close button to clear editingContributor
code = code.replace(/setShowAddModal\(false\)/g, "setShowAddModal(false); setEditingContributor(null);");

// Update form submission to call onUpdateContributor
const submitLogic = `
                  if (editingContributor && props.onUpdateContributor) {
                    props.onUpdateContributor({
                      ...editingContributor,
                      name: newName,
                      phone: newPhone,
                      email: newEmail,
                      location: newLocation,
                      category: newCategory,
                      pledgedAmount: Number(newPledgedAmount) || 0,
                      notes: newNotes
                    });
                  } else {
                    onAddContributor({
                      name: newName,
                      phone: newPhone,
                      email: newEmail || undefined,
                      location: newLocation || undefined,
                      category: newCategory,
                      pledgedAmount: Number(newPledgedAmount) || 0,
                      notes: newNotes || undefined
                    });
                  }
                  setShowAddModal(false);
                  setEditingContributor(null);
`;

code = code.replace(/onAddContributor\(\{\s*name: newName,\s*phone: newPhone,[\s\S]*?\}\);\s*setShowAddModal\(false\);/g, submitLogic);

fs.writeFileSync('src/components/ContributorsView.tsx', code);
