import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { ACCESS_TOKEN_TTL_MS, REFRESH_TOKEN_TTL_MS } from './token.service.js';

describe('AuthController', () => {
  let controller: AuthController;
  const authService = {
    signup: vi.fn(),
    login: vi.fn(),
    logout: vi.fn(),
    getCurrentUser: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('sets the tokens in HTTP-only cookies and only returns the user', async () => {
    const user = { id: 'user-id', email: 'user@example.com' };
    authService.login.mockResolvedValue({
      accessToken: 'access-token',
      refreshToken: 'refresh-token',
      user,
    });
    const response = { cookie: vi.fn() };

    const result = await controller.login(
      { email: 'user@example.com', password: 'password' },
      response as never,
    );

    expect(result).toEqual({ user });
    expect(response.cookie).toHaveBeenNthCalledWith(
      1,
      'access_token',
      'access-token',
      expect.objectContaining({
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: ACCESS_TOKEN_TTL_MS,
      }),
    );
    expect(response.cookie).toHaveBeenNthCalledWith(
      2,
      'refresh_token',
      'refresh-token',
      expect.objectContaining({
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: REFRESH_TOKEN_TTL_MS,
      }),
    );
  });

  it('revokes the refresh token and clears both auth cookies on logout', async () => {
    const response = { clearCookie: vi.fn() };

    const result = await controller.logout(
      { cookies: { refresh_token: 'refresh-token' } } as never,
      response as never,
    );

    expect(authService.logout).toHaveBeenCalledWith('refresh-token');
    expect(response.clearCookie).toHaveBeenNthCalledWith(
      1,
      'access_token',
      expect.objectContaining({ httpOnly: true, path: '/' }),
    );
    expect(response.clearCookie).toHaveBeenNthCalledWith(
      2,
      'refresh_token',
      expect.objectContaining({ httpOnly: true, path: '/' }),
    );
    expect(result).toEqual({ message: 'Logged out' });
  });

  it('clears cookies when the refresh cookie is missing', async () => {
    const response = { clearCookie: vi.fn() };

    await controller.logout({ cookies: {} } as never, response as never);

    expect(authService.logout).toHaveBeenCalledWith(undefined);
    expect(response.clearCookie).toHaveBeenCalledTimes(2);
  });

  it('gets the authenticated user from the access-token cookie', async () => {
    const user = { id: 'user-id', email: 'user@example.com' };
    authService.getCurrentUser.mockResolvedValue(user);

    const result = await controller.getCurrentUser({
      cookies: { access_token: 'access-token' },
    } as never);

    expect(authService.getCurrentUser).toHaveBeenCalledWith('access-token');
    expect(result).toEqual(user);
  });
});
