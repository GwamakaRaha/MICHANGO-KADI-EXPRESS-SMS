const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Replace setContributors([...contributors, newCon])
code = code.replace(/setContributors\(\[\.\.\.contributors, (\{ \.\.\.newCon.*? \})\]\);/, 'const finalCon = $1; setContributors([...contributors, finalCon]); addContributor(finalCon);');

// Replace setContributors(contributors.map(c => c.id === updated.id ? updated : c));
code = code.replace(/setContributors\(contributors\.map\(c => c\.id === updated\.id \? updated : c\)\);/, 'setContributors(contributors.map(c => c.id === updated.id ? updated : c)); updateContributor(updated.id, updated);');

// Replace setContributors(contributors.filter(c => c.id !== id));
code = code.replace(/setContributors\(contributors\.filter\(c => c\.id !== id\)\);/, 'setContributors(contributors.filter(c => c.id !== id)); removeContributor(id);');

// For payments
code = code.replace(/setPayments\(\[newPayment, \.\.\.payments\]\);/, 'setPayments([newPayment, ...payments]); addPaymentWithId(newPayment.id, newPayment);');

code = code.replace(/setPayments\(payments\.map\(p => p\.id === updated\.id \? updated : p\)\);/, 'setPayments(payments.map(p => p.id === updated.id ? updated : p)); updatePayment(updated.id, updated);');

code = code.replace(/setPayments\(payments\.filter\(p => p\.id !== id\)\);/, 'setPayments(payments.filter(p => p.id !== id)); removePayment(id);');

// For Pledge updates: setContributors(contributors.map(c => c.id === conId ? { ...c, pledgedAmount, notes: notes !== undefined ? notes : c.notes } : c));
code = code.replace(/setContributors\(contributors\.map\(c => c\.id === conId \? (\{ \.\.\.c, pledgedAmount, notes: notes !== undefined \? notes : c\.notes \}) : c\)\);/, 
  'const updated = $1; setContributors(contributors.map(c => c.id === conId ? updated : c)); updateContributor(conId, updated);');

// Import contributors
code = code.replace(/setContributors\(\[\.\.\.contributors, \.\.\.newContributors\]\);/, 'setContributors([...contributors, ...newContributors]); newContributors.forEach(c => addWithId(c.id, c)); // Requires importing addWithId properly');

fs.writeFileSync('src/App.tsx', code);
