import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { act, render, userEvent, within } from '@testing-library/react-native';
import { AccessibilityContractError, assertAccessibilityContracts } from '@gymgyme/rntl-accessibility-contracts';

const copy = {
  tr: {
    booking: 'Randevu al', confirmation: 'Randevu onaylandı',
    failure: 'Randevu alınamadı. Tekrar deneyin.',
  },
  en: {
    booking: 'Book appointment', confirmation: 'Appointment confirmed',
    failure: 'Could not book the appointment. Try again.',
  },
} as const;

type Locale = keyof typeof copy;

function Appointment({ locale, submit, padding = 8 }: {
  locale: Locale; submit: () => Promise<void>; padding?: number;
}) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'settled' | 'failed'>('idle');
  const busy = status === 'submitting';
  const { booking, confirmation, failure } = copy[locale];

  return (
    <View style={{ padding }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={booking}
        accessibilityState={{ disabled: busy, busy }}
        disabled={busy}
        onPress={() => {
          setStatus('submitting');
          void submit().then(() => setStatus('settled'), () => setStatus('failed'));
        }}
      >
        <Text>{booking}</Text>
      </Pressable>
      {status === 'failed' && (
        <Text accessible accessibilityRole="alert" accessibilityLabel={failure}>
          {failure}
        </Text>
      )}
      {status === 'settled' && (
        <Text accessible accessibilityRole="alert" accessibilityLabel={confirmation}>
          {confirmation}
        </Text>
      )}
    </View>
  );
}

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>(done => { resolve = done; });
  return { promise, resolve };
}

test.each(['tr', 'en'] as const)('%s appointment keeps its contract through press and settlement', async locale => {
  const request = deferred();
  const submit = jest.fn(() => request.promise);
  const { booking, confirmation } = copy[locale];
  const screen = await render(<Appointment locale={locale} submit={submit} />);
  const action = { id: 'appointment.submit', role: 'button', name: booking };
  function check(stage: string, busy: boolean) {
    assertAccessibilityContracts(screen, [
      { ...action, state: { disabled: busy, busy } },
      { id: 'appointment.confirmation', role: 'alert', name: confirmation, presence: 'absent' },
    ], { scenario: locale + '/' + stage });
  }

  check('idle', false);
  await screen.rerender(<Appointment locale={locale} submit={submit} padding={32} />);
  check('style-only', false);

  await userEvent.setup().press(screen.getByRole('button', { name: booking }));
  expect(submit).toHaveBeenCalledTimes(1);
  check('submitting', true);

  await act(async () => { request.resolve(); await request.promise; });
  assertAccessibilityContracts(screen, [
    { ...action, state: { disabled: false, busy: false } },
    { id: 'appointment.confirmation', role: 'alert', name: confirmation },
  ], { scenario: locale + '/settled' });
});

test('missing name and wrong button state are reported together', async () => {
  const screen = await render(
    <View>
      <Pressable accessibilityRole="button" accessibilityLabel="Book appointment"
        accessibilityState={{ disabled: false, busy: false }} />
      <Text accessible accessibilityRole="alert">Done</Text>
    </View>,
  );

  try {
    assertAccessibilityContracts(screen, [
      { id: 'appointment.submit', role: 'button', name: 'Book appointment',
        state: { disabled: true, busy: true } },
      { id: 'appointment.confirmation', role: 'alert', name: 'Appointment confirmed' },
    ], { scenario: 'en/submitting' });
    throw new Error('Expected failed contracts');
  } catch (error) {
    if (!(error instanceof AccessibilityContractError)) throw error;
    expect(error.message).toContain('en/submitting');
    expect(error.message).toContain('[appointment.submit]');
    expect(error.message).toContain('disabled=true, busy=true');
    expect(error.message).toContain('[appointment.confirmation]');
    expect(error.message).toContain('found 0');
    expect(error.failures.map(({ code }) => code)).toEqual(['state', 'identity']);
  }
});


test('scope and hidden filtering exclude same-name decoys', async () => {
  const screen = await render(
    <View>
      <Pressable accessibilityRole="button" accessibilityLabel="Book appointment" />
      <View testID="appointment">
        <Pressable accessibilityRole="button" accessibilityLabel="Book appointment" />
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Pressable accessibilityRole="button" accessibilityLabel="Book appointment" />
        </View>
      </View>
    </View>,
  );
  const scoped = within(screen.getByTestId('appointment'));
  expect(scoped.queryAllByRole('button', {
    name: 'Book appointment', includeHiddenElements: true,
  })).toHaveLength(2);
  expect(scoped.queryAllByRole('button', { name: 'Book appointment' })).toHaveLength(1);
  assertAccessibilityContracts(scoped, [
    { id: 'appointment.submit', role: 'button', name: 'Book appointment' },
  ]);
  expect(() => assertAccessibilityContracts(screen, [
    { id: 'appointment.submit', role: 'button', name: 'Book appointment' },
  ])).toThrow(/found 2/);
});

test('absence is scoped and ignores hidden matches but detects an exposed match', async () => {
  const label = 'Appointment confirmed';
  const visibility = (show: boolean) => (
    <View>
      <Text accessible accessibilityRole="alert">{label}</Text>
      <View testID="appointment">
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Text accessible accessibilityRole="alert">{label}</Text>
        </View>
        {show && <Text accessible accessibilityRole="alert">{label}</Text>}
      </View>
    </View>
  );
  const screen = await render(visibility(false));
  const check = () => assertAccessibilityContracts(within(screen.getByTestId('appointment')), [
    { id: 'appointment.confirmation', role: 'alert', name: label, presence: 'absent' },
  ]);
  expect(check).not.toThrow();
  await screen.rerender(visibility(true));
  expect(check).toThrow(/Expected no alert named "Appointment confirmed"; found 1/);
});

test('a failed appointment can be retried without leaving a stale alert', async () => {
  const retry = deferred();
  const submit = jest.fn<Promise<void>, []>()
    .mockRejectedValueOnce(new Error('Temporary booking failure'))
    .mockReturnValueOnce(retry.promise);
  const { booking, confirmation, failure } = copy.en;
  const screen = await render(<Appointment locale="en" submit={submit} />);
  const user = userEvent.setup();
  const action = { id: 'appointment.submit', role: 'button', name: booking };
  const failedAlert = { id: 'appointment.failure', role: 'alert', name: failure };
  const confirmedAlert = { id: 'appointment.confirmation', role: 'alert', name: confirmation };

  await user.press(screen.getByRole('button', { name: booking }));
  await screen.findByRole('alert', { name: failure });
  assertAccessibilityContracts(screen, [
    { ...action, state: { disabled: false, busy: false } },
    failedAlert,
    { ...confirmedAlert, presence: 'absent' },
  ], { scenario: 'en/failed' });

  await user.press(screen.getByRole('button', { name: booking }));
  expect(submit).toHaveBeenCalledTimes(2);
  assertAccessibilityContracts(screen, [
    { ...action, state: { disabled: true, busy: true } },
    { ...failedAlert, presence: 'absent' },
    { ...confirmedAlert, presence: 'absent' },
  ], { scenario: 'en/retrying' });

  await act(async () => { retry.resolve(); await retry.promise; });
  assertAccessibilityContracts(screen, [
    { ...action, state: { disabled: false, busy: false } },
    { ...failedAlert, presence: 'absent' },
    confirmedAlert,
  ], { scenario: 'en/retried' });
});
