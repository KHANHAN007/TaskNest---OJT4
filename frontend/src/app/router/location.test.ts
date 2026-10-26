import { afterEach, describe, expect, it, vi } from 'vitest';
import { getPathname, subscribeToLocation } from './location';

afterEach(() => vi.unstubAllGlobals());

function browserAt(pathname: string) {
  const browser = Object.assign(new EventTarget(), { location: { pathname } });
  vi.stubGlobal('window', browser);
  return browser;
}

describe('browser history location', () => {
  it('reports the welcome URL after going back from login', () => {
    const browser = browserAt('/login');
    const paths: string[] = [];
    const unsubscribe = subscribeToLocation(() => paths.push(getPathname()));
    browser.location.pathname = '/';
    browser.dispatchEvent(new Event('popstate'));
    expect(paths).toEqual(['/']);
    unsubscribe();
  });

  it('reports the restored URL on pageshow and the forward URL on popstate', () => {
    const browser = browserAt('/register');
    const paths: string[] = [];
    const unsubscribe = subscribeToLocation(() => paths.push(getPathname()));
    browser.location.pathname = '/';
    browser.dispatchEvent(new Event('pageshow'));
    browser.location.pathname = '/login';
    browser.dispatchEvent(new Event('popstate'));
    expect(paths).toEqual(['/', '/login']);
    unsubscribe();
  });

  it('removes both listeners when the app unmounts', () => {
    const browser = browserAt('/');
    const onChange = vi.fn();
    const unsubscribe = subscribeToLocation(onChange);
    unsubscribe();
    browser.dispatchEvent(new Event('popstate'));
    browser.dispatchEvent(new Event('pageshow'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
