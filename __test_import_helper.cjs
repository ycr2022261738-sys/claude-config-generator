
(async () => {
  try {
    const mod = await import('../src/utils/template.js');
    console.log('SUCCESS:', Object.keys(mod));
  } catch(e) {
    console.log('ERROR:', e.constructor.name, e.message.split('
')[0]);
    console.log('CODE:', e.code);
  }
})();
