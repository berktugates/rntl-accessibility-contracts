# rntl-accessibility-contracts (unpublished release candidate)

Opt-in semantic contracts for screens tested with React Native Testing Library.
This checks named roles and requested states, not styles or component trees.
It is not an accessibility audit and does not exercise VoiceOver, TalkBack,
real native view trees, an emulator, or a device.

```ts
import { assertAccessibilityContracts } from '@gymgyme/rntl-accessibility-contracts';

assertAccessibilityContracts(screen, [{
  id: 'appointment.submit',
  role: 'button',
  name: 'Randevu al',
  state: { disabled: true, busy: true },
}], { scenario: 'tr/submitting' });
```

Each contract expects exactly one exposed match for role and localized name.
The optional state fields are disabled, selected, checked (boolean or mixed),
busy and expanded. Matching delegates to the installed Testing Library. The
error groups all semantic failures using stable caller-owned IDs; malformed
configuration throws before queries run. Use a render result or scoped queries.

This package exposes CommonJS and Node ESM with TypeScript declarations and has no runtime
dependency imports. The caller supplies RNTL queries. This private candidate has
not been published to npm.

