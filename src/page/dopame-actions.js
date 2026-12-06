// The app's actions for the system agent (declared in acde.config.jsonc "actions", from
// scripts/actions.mjs). Each one does what the same click does in the window, through TREK's own
// REST API with the window's session, so the page and the other windows show it at once (TREK
// sends every change to the windows that look at the trip over its WebSocket).
//
// Also here: the window that was opened by open_trip_in_new_window shows its trip.
(function () {
  'use strict';
  const T = () => window.trekDopame;
  const api = () => T().api;

  const need = (value, name) => {
    if (value === undefined || value === null || value === '') throw invalid(name + ' is required');
    return value;
  };
  const invalid = (message) => Object.assign(new Error(message), { code: 'invalid_args' });
  const tripIdOf = (args) => {
    const id = Number(need(args.tripId, 'tripId'));
    if (!Number.isInteger(id) || id < 1) throw invalid('tripId must be a trip id (list_trips gives them)');
    return id;
  };

  // Moves the window to another page of the app without loading it again (the way a link of the app does).
  const navigate = (path) => {
    history.pushState({}, '', path);
    dispatchEvent(new PopStateEvent('popstate'));
  };
  // The login page leaves for the dashboard itself after its own form; after an action it is left here.
  const enterApp = () => {
    if (/^\/(login|register)/.test(location.pathname)) navigate('/dashboard');
  };
  const onDashboard = () => location.pathname === '/dashboard' || location.pathname === '/';
  // The windows that look at the trip learn of a change over the WebSocket; the dashboard reads its trips
  // when it opens, so it is shown again: away for a moment and back, no reload (a reload would end the
  // next action that is already on its way).
  const refreshDashboard = () => {
    if (!onDashboard()) return;
    navigate('/settings');
    setTimeout(() => navigate('/dashboard'), 200);
  };
  // The login page's own store (patch 0003): signing in or up through it updates the window as a click does.
  const authStore = async () => {
    for (let i = 0; i < 200 && !window.__trekAuth; i++) await T().sleep(100);
    if (!window.__trekAuth) throw new Error('the page has not started yet');
    return window.__trekAuth;
  };
  const rejected = async (run) => {
    try {
      return await run();
    } catch (error) {
      throw Object.assign(error, { code: 'rejected' });
    }
  };
  const userInfo = (u) => ({ id: u.id, username: u.username, email: u.email, role: u.role });
  const summaryOfTrip = (t) => ({
    id: t.id,
    title: t.title,
    description: t.description || null,
    start_date: t.start_date || null,
    end_date: t.end_date || null,
    currency: t.currency,
    days: t.day_count,
    places: t.place_count,
    archived: !!t.is_archived,
    owner: t.owner_username,
  });
  const placeInfo = (p, dayOf) => ({
    id: p.id,
    name: p.name,
    lat: p.lat,
    lng: p.lng,
    address: p.address || null,
    notes: p.notes || null,
    day: dayOf ? dayOf.get(p.id) || null : undefined,
  });
  const bookingInfo = (b) => ({
    id: b.id,
    title: b.title,
    type: b.type,
    status: b.status,
    confirmation_number: b.confirmation_number || null,
    time: b.reservation_time || null,
    end_time: b.reservation_end_time || null,
    location: b.location || null,
    day: b.day_number || null,
  });
  const budgetInfo = (data) => {
    const guard = null;
    const byCategory = {};
    let total = 0;
    for (const item of data.budget) {
      const amount = Number(item.total_price) || 0;
      total += amount;
      byCategory[item.category || 'other'] = Math.round(((byCategory[item.category || 'other'] || 0) + amount) * 100) / 100;
    }
    return {
      currency: data.trip.currency,
      total: Math.round(total * 100) / 100,
      byCategory,
      items: data.budget.map((i) => ({ id: i.id, name: i.name, amount: i.total_price, category: i.category, note: i.note || null })),
      guard,
    };
  };
  const dayMap = (days) => {
    const map = new Map();
    for (const day of days) for (const a of day.assignments || []) if (a.place) map.set(a.place.id, day.day_number);
    return map;
  };

  const handlers = {
    async get_session() {
      const config = await api().get('/auth/app-config');
      try {
        const { user } = await api().get('/auth/me');
        return { signedIn: true, user: { id: user.id, username: user.username, email: user.email, role: user.role }, hasAccounts: !!config.has_users };
      } catch (error) {
        if (error.status === 401) return { signedIn: false, user: null, hasAccounts: !!config.has_users, registrationOpen: !!config.allow_registration };
        throw error;
      }
    },

    async sign_up({ username, email, password }) {
      const auth = await authStore();
      await rejected(() => auth.getState().register(need(username, 'username'), need(email, 'email'), need(password, 'password')));
      enterApp();
      return { signedIn: true, user: userInfo(auth.getState().user) };
    },

    async sign_in({ email, password }) {
      const auth = await authStore();
      const result = await rejected(() => auth.getState().login(need(email, 'email'), need(password, 'password')));
      if (result && result.mfa_required) throw Object.assign(new Error('this account needs a two-factor code, sign in in the window'), { code: 'mfa_required' });
      enterApp();
      return { signedIn: true, user: userInfo(auth.getState().user) };
    },

    async sign_out() {
      const auth = await authStore();
      await auth.getState().logout();
      navigate('/login');
      return { signedIn: false };
    },
    async list_trips() {
      const { trips } = await api().get('/trips');
      return { trips: trips.map(summaryOfTrip) };
    },

    async create_trip({ title, description, start_date, end_date, days, currency, open }) {
      const body = { title: need(title, 'title') };
      if (description) body.description = description;
      if (start_date) body.start_date = start_date;
      if (end_date) body.end_date = end_date;
      if (!start_date && !end_date) body.day_count = days || 7;
      if (currency) body.currency = String(currency).toUpperCase();
      const created = await api().post('/trips', body);
      const trip = created.trip;
      if (open) navigate('/trips/' + trip.id);
      else refreshDashboard();
      return { trip: summaryOfTrip(trip) };
    },

    async open_trip(args) {
      const id = tripIdOf(args);
      await api().get('/trips/' + id);
      navigate('/trips/' + id);
      return { opened: id, path: location.pathname };
    },

    async delete_trip(args) {
      const id = tripIdOf(args);
      await api().del('/trips/' + id);
      if (onDashboard()) refreshDashboard();
      else if (T().currentTripId() === id) navigate('/dashboard');
      return { deleted: id };
    },

    async get_trip(args) {
      const data = await T().loadTrip(tripIdOf(args));
      return {
        trip: summaryOfTrip(data.trip),
        days: data.days.map((d) => ({ day: d.day_number, date: d.date || null, places: (d.assignments || []).map((a) => a.place && a.place.name).filter(Boolean) })),
        places: data.places.length,
        bookings: data.bookings.map(bookingInfo),
        budget: budgetInfo(data),
      };
    },

    async add_place(args) {
      const id = tripIdOf(args);
      const body = { name: need(args.name, 'name') };
      for (const key of ['address', 'notes']) if (args[key]) body[key] = args[key];
      if (args.lat !== undefined && args.lng !== undefined) {
        body.lat = Number(args.lat);
        body.lng = Number(args.lng);
      }
      let day = null;
      if (args.day) {
        const { days } = await api().get('/trips/' + id + '/days');
        day = T().dayByNumber(days, args.day);
        if (!day) throw invalid('the trip has no day ' + args.day);
      }
      const { place } = await api().post('/trips/' + id + '/places', body);
      if (day) await api().post('/trips/' + id + '/days/' + day.id + '/assignments', { place_id: place.id });
      return { place: placeInfo(place), day: day ? day.day_number : null };
    },

    async list_places(args) {
      const data = await T().loadTrip(tripIdOf(args));
      const days = dayMap(data.days);
      return { places: data.places.slice().sort((a, b) => a.id - b.id).map((p) => placeInfo(p, days)) };
    },

    async add_booking(args) {
      const id = tripIdOf(args);
      const body = { title: need(args.title, 'title'), type: args.type || 'other', status: args.status || 'confirmed' };
      if (args.confirmation_number) body.confirmation_number = args.confirmation_number;
      if (args.time) body.reservation_time = args.time;
      if (args.end_time) body.reservation_end_time = args.end_time;
      if (args.location) body.location = args.location;
      if (args.notes) body.notes = args.notes;
      if (args.day) {
        const { days } = await api().get('/trips/' + id + '/days');
        const day = T().dayByNumber(days, args.day);
        if (!day) throw invalid('the trip has no day ' + args.day);
        body.day_id = day.id;
      }
      const { reservation } = await api().post('/trips/' + id + '/reservations', body);
      return { booking: bookingInfo(reservation) };
    },

    async list_bookings(args) {
      const { reservations } = await api().get('/trips/' + tripIdOf(args) + '/reservations');
      return { bookings: reservations.map(bookingInfo) };
    },

    async add_budget_item(args) {
      const id = tripIdOf(args);
      const amount = Number(need(args.amount, 'amount'));
      if (!(amount >= 0)) throw invalid('amount must be a number of 0 or more');
      const body = { name: need(args.name, 'name'), total_price: amount, category: args.category || 'other' };
      if (args.note) body.note = args.note;
      const { item } = await api().post('/trips/' + id + '/budget', body);
      return { item: { id: item.id, name: item.name, amount: item.total_price, category: item.category } };
    },

    async list_budget(args) {
      return budgetInfo(await T().loadTrip(tripIdOf(args)));
    },

    async open_trip_in_new_window(args) {
      const id = tripIdOf(args);
      return { opened: id, window: await T().openInNewWindow(id) };
    },

    async budget_guard(args) {
      return T().budgetGuard(tripIdOf(args));
    },

    async set_budget_cap(args) {
      const id = tripIdOf(args);
      const cap = Number(need(args.cap, 'cap'));
      if (!(cap >= 0)) throw invalid('cap must be a number of 0 or more');
      return T().budgetGuard(id, cap === 0 ? null : cap);
    },

    async import_places(args) {
      return T().importPlaces(tripIdOf(args), need(args.text, 'text'));
    },

    async suggest_packing(args) {
      const id = tripIdOf(args);
      const scenarios = args.scenarios === undefined || args.scenarios === null ? [] : args.scenarios;
      if (!Array.isArray(scenarios)) throw invalid('scenarios must be a list of kinds of trip: ' + T().SCENARIOS.join(', '));
      // an unknown kind is an error that lists the known ones (it used to be dropped without a word)
      const unknown = scenarios.filter((key) => !T().SCENARIOS.includes(key));
      if (unknown.length) throw invalid('unknown scenario ' + unknown.map((key) => JSON.stringify(key)).join(', ') + ': must be one of ' + T().SCENARIOS.join(', '));
      return T().suggestPacking(id, scenarios, !!args.apply);
    },

    async check_day_pace(args) {
      return T().dayPace(tripIdOf(args));
    },

    async optimize_day(args) {
      const id = tripIdOf(args);
      const day = Number(need(args.day, 'day'));
      if (!Number.isInteger(day) || day < 1) throw invalid('day must be a day number (1 is the first day)');
      const applied = await T().applyBetterOrder(id, day);
      const report = await T().dayPace(id);
      return { ...report, applied };
    },
  };

  const failure = (error) => {
    const message = String((error && error.message) || error);
    const code = error && error.code ? error.code : error && error.status === 401 ? 'not_signed_in' : error && error.status === 403 ? 'forbidden' : error && error.status === 404 ? 'not_found' : error && error.status >= 400 && error.status < 500 ? 'invalid_args' : 'failed';
    return { error: { code, message } };
  };

  import('acde:actions')
    .then((module) => {
      const actions = module.actions || module.default;
      if (!actions || !actions.handle) return;
      for (const [name, run] of Object.entries(handlers)) {
        actions.handle(name, async (args) => {
          try {
            return { ok: true, output: await run(args || {}) };
          } catch (error) {
            return failure(error);
          }
        });
      }
    })
    .catch(() => {
      // a plain browser has no actions
    });

  // A window opened by open_trip_in_new_window (acde:open, request kind "open-trip") shows that trip.
  import('acde:window')
    .then((module) => {
      const self = module.window || module.default;
      if (!self || !self.on) return;
      self.on('request', (request) => {
        if (request && request.kind === 'open-trip' && Number(request.tripId) > 0) location.replace('/trips/' + Number(request.tripId));
      });
    })
    .catch(() => {});
})();
