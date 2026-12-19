'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const {
  ROLES,
} = require('../src/constants/roles');

function createResponse() {
  return {
    statusCode: 200,
    body: null,

    status(code) {
      this.statusCode = code;
      return this;
    },

    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

function createDatabase({
  exists = false,
  role = null,
} = {}) {
  return {
    collection() {
      return {
        doc() {
          return {
            async get() {
              return {
                exists,

                data() {
                  return {
                    role,
                  };
                },
              };
            },
          };
        },
      };
    },
  };
}

function loadVerifyAuth({
  verifyIdToken,
  getUser,
  database = createDatabase(),
} = {}) {
  const firebasePath =
    require.resolve(
      '../src/config/firebase'
    );

  const verifyAuthPath =
    require.resolve(
      '../src/middleware/verifyAuth'
    );

  delete require.cache[verifyAuthPath];

  require.cache[firebasePath] = {
    id: firebasePath,
    filename: firebasePath,
    loaded: true,

    exports: {
      auth: {
        verifyIdToken:
          verifyIdToken ||
          (async () => ({
            uid: 'customer-uid-1',
          })),

        getUser:
          getUser ||
          (async () => ({
            disabled: false,
          })),
      },

      db: database,
    },
  };

  return {
    verifyAuth:
      require(verifyAuthPath),

    cleanup() {
      delete require.cache[
        verifyAuthPath
      ];

      delete require.cache[
        firebasePath
      ];
    },
  };
}

test('missing token returns standardized authentication error', async () => {
  const loaded = loadVerifyAuth();

  try {
    const response =
      createResponse();

    let nextCalled = false;

    await loaded.verifyAuth(
      {
        headers: {},
      },
      response,
      () => {
        nextCalled = true;
      }
    );

    assert.equal(
      response.statusCode,
      401
    );

    assert.deepEqual(
      response.body,
      {
        success: false,
        code:
          'AUTHENTICATION_REQUIRED',
        message:
          'Authentication token is required.',
      }
    );

    assert.equal(
      nextCalled,
      false
    );
  } finally {
    loaded.cleanup();
  }
});

test('invalid token returns standardized authentication error', async () => {
  const loaded =
    loadVerifyAuth({
      async verifyIdToken() {
        throw Object.assign(
          new Error(
            'Simulated revoked token'
          ),
          {
            code:
              'auth/id-token-revoked',
          }
        );
      },
    });

  const originalWarn =
    console.warn;

  console.warn = () => {};

  try {
    const response =
      createResponse();

    let nextCalled = false;

    await loaded.verifyAuth(
      {
        headers: {
          authorization:
            'Bearer invalid-token',
        },
      },
      response,
      () => {
        nextCalled = true;
      }
    );

    assert.equal(
      response.statusCode,
      401
    );

    assert.deepEqual(
      response.body,
      {
        success: false,
        code:
          'AUTHENTICATION_INVALID',
        message:
          'Invalid, expired or revoked authentication token.',
      }
    );

    assert.equal(
      nextCalled,
      false
    );
  } finally {
    console.warn =
      originalWarn;

    loaded.cleanup();
  }
});

test('disabled account returns standardized account error', async () => {
  const loaded =
    loadVerifyAuth({
      async verifyIdToken(
        token,
        checkRevoked
      ) {
        assert.equal(
          token,
          'disabled-token'
        );

        assert.equal(
          checkRevoked,
          true
        );

        return {
          uid:
            'disabled-user-uid',
        };
      },

      async getUser(uid) {
        assert.equal(
          uid,
          'disabled-user-uid'
        );

        return {
          disabled: true,
        };
      },
    });

  try {
    const response =
      createResponse();

    let nextCalled = false;

    await loaded.verifyAuth(
      {
        headers: {
          authorization:
            'Bearer disabled-token',
        },
      },
      response,
      () => {
        nextCalled = true;
      }
    );

    assert.equal(
      response.statusCode,
      403
    );

    assert.deepEqual(
      response.body,
      {
        success: false,
        code:
          'ACCOUNT_DISABLED',
        message:
          'User account is disabled.',
      }
    );

    assert.equal(
      nextCalled,
      false
    );
  } finally {
    loaded.cleanup();
  }
});

test('valid token attaches trusted user and calls next', async () => {
  const loaded =
    loadVerifyAuth({
      async verifyIdToken(
        token,
        checkRevoked
      ) {
        assert.equal(
          token,
          'valid-token'
        );

        assert.equal(
          checkRevoked,
          true
        );

        return {
          uid:
            'customer-uid-1',
          email:
            'customer@example.com',
          email_verified: true,
          phone_number:
            '+919876543210',
          auth_time: 123456,
          role: ROLES.CUSTOMER,
        };
      },

      async getUser(uid) {
        assert.equal(
          uid,
          'customer-uid-1'
        );

        return {
          disabled: false,
          email: 'customer@example.com',
          emailVerified: true,
        };
      },
    });

  try {
    const request = {
      headers: {
        authorization:
          'Bearer valid-token',
      },
    };

    const response =
      createResponse();

    let nextCalled = false;

    await loaded.verifyAuth(
      request,
      response,
      () => {
        nextCalled = true;
      }
    );

    assert.equal(
      nextCalled,
      true
    );

    assert.deepEqual(
      request.user,
      {
        uid: 'customer-uid-1',
        email:
          'customer@example.com',
        phoneNumber:
          '+919876543210',
        role: ROLES.CUSTOMER,
        authTime: 123456,
      }
    );

    assert.equal(
      response.statusCode,
      200
    );

    assert.equal(
      response.body,
      null
    );
  } finally {
    loaded.cleanup();
  }
});

for (const [label, claim, record] of [
  ['unverified token', { email_verified: false }, {}],
  ['missing verification claim', { email_verified: undefined }, {}],
  ['non-boolean claim', { email_verified: 'true' }, {}],
  ['unverified live account', {}, { emailVerified: false }],
  ['missing account verification', {}, { emailVerified: undefined }],
  ['changed email', {}, { email: 'new@example.invalid' }],
  ['missing email', { email: undefined }, { email: undefined }],
  ['empty email', { email: '' }, { email: '' }],
  ['whitespace email', { email: '   ' }, { email: '   ' }],
  ['case mismatch', {}, { email: 'Test@example.invalid' }],
  ['trailing whitespace mismatch', {}, { email: 'test@example.invalid ' }],
  ['phone only', { email: undefined, email_verified: false, phone_number: 'test' }, {}],
]) {
  test(label + ' cannot reach trusted role lookup or protected handlers', async () => {
    const email = 'test@example.invalid';
    let lookups = 0;
    let handled = false;
    const loaded = loadVerifyAuth({
      verifyIdToken: async () => ({
        uid: 'test-user', email, email_verified: true, role: ROLES.ADMIN, ...claim,
      }),
      getUser: async () => ({ disabled: false, email, emailVerified: true, ...record }),
      database: { collection() { lookups++; throw new Error('unexpected lookup'); } },
    });
    try {
      const req = { headers: { authorization: 'Bearer fixture' } };
      const res = createResponse();
      await loaded.verifyAuth(req, res, () => { handled = true; });
      assert.equal(res.statusCode, 403);
      assert.equal(res.body.code, 'EMAIL_VERIFICATION_REQUIRED');
      assert.equal(lookups, 0);
      assert.equal(handled, false);
      assert.equal(req.user, undefined);
    } finally {
      loaded.cleanup();
    }
  });
}
