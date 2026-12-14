import { describe, expect, it, vi } from 'vitest';
import {
  canUpload,
  fabOrder,
  fetchZip,
  fileName,
  orderPageFrom,
  rawFileUrl,
  uploadForm,
  uploadOrder,
  type FabOrder,
} from './fab-order';

const files = {
  path: 'PCB/distribution/production/pd-v1.zip',
  ref: 'de3b3dd8666f44064451dd29977c777d5a77d279',
  width: 45.5,
  height: 37,
  layers: 2,
};

const pcbway: FabOrder = fabOrder('pcbway', 'PunderWorks/PowerBoards', files);
const ORDER_PAGE = 'https://www.pcbway.com/orderonline.aspx?outsideid=03f23331-ae61-4dad-ab80-78763349d551';

const reply = (body: unknown, status = 200) =>
  new Response(typeof body === 'string' ? body : JSON.stringify(body), { status });

describe('rawFileUrl', () => {
  it('points at the file on raw.githubusercontent.com at the ref', () => {
    expect(rawFileUrl('PunderWorks/SwitchBoard', 'switchboard-v1.1', '/PCB/v1.x/production/sb.zip')).toBe(
      'https://raw.githubusercontent.com/PunderWorks/SwitchBoard/switchboard-v1.1/PCB/v1.x/production/sb.zip',
    );
  });

  it('escapes a ref with a slash', () => {
    expect(rawFileUrl('o/r', 'release/v1', 'a.zip')).toBe('https://raw.githubusercontent.com/o/r/release%2Fv1/a.zip');
  });
});

describe('fileName', () => {
  it('takes the last path segment', () => {
    expect(fileName('PCB/regulator/production/regulator-v1.zip')).toBe('regulator-v1.zip');
    expect(fileName('board.zip')).toBe('board.zip');
  });
});

describe('fabOrder', () => {
  it('carries what the button needs', () => {
    expect(pcbway).toEqual({
      provider: 'pcbway',
      zipUrl: `https://raw.githubusercontent.com/PunderWorks/PowerBoards/${files.ref}/${files.path}`,
      fileName: 'pd-v1.zip',
      width: 45.5,
      height: 37,
      layers: 2,
    });
  });
});

describe('canUpload', () => {
  it('is true for PCBWay and false for JLCPCB', () => {
    expect(canUpload('pcbway')).toBe(true);
    expect(canUpload('jlcpcb')).toBe(false);
  });
});

describe('uploadForm', () => {
  it("matches PCBWay's KiCad plugin fields", async () => {
    const form = uploadForm(new Blob(['zip']), pcbway);
    const file = form.get('upload[file]') as File;
    expect(file.name).toBe('pd-v1.zip');
    expect(await file.text()).toBe('zip');
    expect(form.get('boardWidth')).toBe('45.5');
    expect(form.get('boardHeight')).toBe('37');
    expect(form.get('boardLayer')).toBe('2');
  });
});

describe('orderPageFrom', () => {
  it('returns the redirect from a real reply', () => {
    const real = {
      redirect: ORDER_PAGE,
      url: 'https://pcb-files.s3.us-west-2.amazonaws.com/gerber/26/12/14/x.zip',
      title: '',
      original: 'pd-v1.zip',
      state: 'SUCCESS',
    };
    expect(orderPageFrom(real, 'www.pcbway.com')).toBe(ORDER_PAGE);
  });

  it('rejects a reply without a redirect', () => {
    expect(() => orderPageFrom({ state: 'ERROR' }, 'www.pcbway.com')).toThrow('no order page');
    expect(() => orderPageFrom(null, 'www.pcbway.com')).toThrow('no order page');
    expect(() => orderPageFrom({ redirect: 'not a url' }, 'www.pcbway.com')).toThrow('no order page');
  });

  it('rejects a redirect off the provider, or not https', () => {
    expect(() => orderPageFrom({ redirect: 'https://evil.example/x' }, 'www.pcbway.com')).toThrow('outside');
    expect(() => orderPageFrom({ redirect: 'http://www.pcbway.com/x' }, 'www.pcbway.com')).toThrow('outside');
    expect(() => orderPageFrom({ redirect: 'javascript:alert(1)' }, 'www.pcbway.com')).toThrow('outside');
  });
});

describe('fetchZip', () => {
  it('returns the zip', async () => {
    const fetchFn = vi.fn(async () => reply('zip-bytes'));
    expect(await (await fetchZip(pcbway, fetchFn)).text()).toBe('zip-bytes');
    expect(fetchFn).toHaveBeenCalledWith(pcbway.zipUrl);
  });

  it('fails on a missing file', async () => {
    const fetchFn = vi.fn(async () => reply('404: Not Found', 404));
    await expect(fetchZip(pcbway, fetchFn)).rejects.toThrow("Couldn't get pd-v1.zip (404)");
  });
});

describe('uploadOrder', () => {
  it('fetches the zip, uploads it to PCBWay, and returns the order page', async () => {
    const fetchFn = vi.fn(async (url: string | URL | Request) =>
      String(url) === pcbway.zipUrl ? reply('zip') : reply({ redirect: ORDER_PAGE, state: 'SUCCESS' }),
    );
    expect(await uploadOrder(pcbway, fetchFn as typeof fetch)).toBe(ORDER_PAGE);
    const [url, init] = fetchFn.mock.calls[1] as unknown as [string, RequestInit];
    expect(url).toBe('https://www.pcbway.com/Common/KiCadUpFile/');
    expect(init.method).toBe('POST');
    expect((init.body as FormData).get('boardLayer')).toBe('2');
  });

  it('fails when the upload is refused', async () => {
    const fetchFn = vi.fn(async (url: string | URL | Request) =>
      String(url) === pcbway.zipUrl ? reply('zip') : reply('Server error', 500),
    );
    await expect(uploadOrder(pcbway, fetchFn as typeof fetch)).rejects.toThrow('The upload failed (500)');
  });

  it("refuses a provider that doesn't take uploads, without fetching", async () => {
    const fetchFn = vi.fn();
    await expect(uploadOrder({ ...pcbway, provider: 'jlcpcb' }, fetchFn)).rejects.toThrow("doesn't take uploads");
    expect(fetchFn).not.toHaveBeenCalled();
  });
});
