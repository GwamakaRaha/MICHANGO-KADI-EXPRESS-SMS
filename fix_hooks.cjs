const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');

// Remove the wrongly placed hooks
code = code.replace(/const \{ addWithId: addContributorWithId[\s\S]*?const addContributor = \(c: any\) => addContributorWithId\(c.id, c\);\n/, '');

// Insert them after currentEventId
code = code.replace(
  /const \[currentEventId, setCurrentEventId\] = useState<string>\(\(\) => \{[\s\S]*?\}\);/m,
  `$&
  const { addWithId: addContributorWithId, update: updateContributor, remove: removeContributor } = useSubcollection<Contributor>('contributors', currentEventId);
  const { addWithId: addPaymentWithId, update: updatePayment, remove: removePayment } = useSubcollection<Payment>('payments', currentEventId);
  const addContributor = (c: any) => addContributorWithId(c.id, c);
  const addWithId = (id: string, c: any) => addContributorWithId(id, c);
`
);

fs.writeFileSync('src/App.tsx', code);
