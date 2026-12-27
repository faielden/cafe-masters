'use client';

import type { MouseEvent, ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';
import { EXTERNAL_PATHS } from '@/lib/paths';

/**
 * 위의 긴 섹션이 접히면 방금 누른 제목이 창 밖으로 밀려납니다. 접힌 후, 화면에 그리기 전에 제목이 보이게 맞춥니다
 * @description toggle 이벤트에서 하지 않습니다. '페이지에서 찾기'로 펼쳐졌을 때도 불려 찾은 글에서 멀어집니다.
 */
const keepTitleVisible = ({ currentTarget }: MouseEvent<HTMLElement>) => {
  requestAnimationFrame(() =>
    currentTarget.scrollIntoView({ block: 'nearest' }),
  );
};

export interface ISection {
  title: string;
  children: ReactNode;
}

/** 접어 둔 섹션. name이 같아 하나를 펼치면 펼쳐져 있던 것이 접힙니다 */
function Section({ title, children }: ISection) {
  return (
    <details
      name="privacy"
      className="group border-t border-line last-of-type:border-b"
    >
      <summary
        onClick={keepTitleVisible}
        className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 text-[16.5px] font-[650] tracking-[-.01em] [&::-webkit-details-marker]:hidden"
      >
        <h3>{title}</h3>
        <ChevronDown
          aria-hidden
          strokeWidth={1.8}
          className="size-5 shrink-0 text-ink-muted group-open:rotate-180 motion-safe:transition-transform motion-safe:duration-200"
        />
      </summary>
      <div className="flex flex-col gap-3.5 pt-0.5 pb-[26px] text-[15.5px] leading-[1.62]">
        {children}
      </div>
    </details>
  );
}

export interface IItems {
  items: { name: string; detail: ReactNode }[];
}

/** 이름과 설명이 짝인 목록 */
function Items({ items }: IItems) {
  return (
    <dl className="flex flex-col gap-4">
      {items.map(({ name, detail }) => (
        <div key={name}>
          <dt className="font-[650]">{name}</dt>
          <dd className="mt-px text-ink-muted">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

export interface ICompany extends IItems {
  name: string;
}

/** 해외로 옮기는 정보를 회사마다 묶은 칸. 왼쪽이 항목 이름입니다 */
function Company({ name, items }: ICompany) {
  return (
    <section className="rounded-[14px] bg-field px-4 pt-4 pb-[18px]">
      <h4 className="mb-2.5 text-[17px] font-bold">{name}</h4>
      <dl className="flex flex-col gap-2.5">
        {items.map(({ name, detail }) => (
          <div
            key={name}
            className="grid grid-cols-[76px_minmax(0,1fr)] gap-x-3"
          >
            <dt className="pt-px text-sm leading-normal font-[550] text-ink-muted">
              {name}
            </dt>
            <dd className="text-[15px] leading-[1.55]">{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** 운영자가 정해야 하는 값. 정해지면 글자로 바꾸고, 모두 없어지면 이 컴포넌트도 지웁니다 */
function Unconfirmed({ children }: { children: ReactNode }) {
  return (
    <mark className="rounded-[5px] bg-cta box-decoration-clone px-1.5 py-0.5 text-cta-ink">
      [확인 필요: {children}]
    </mark>
  );
}

/** 위아래 여백은 줄 간격을 바꾸지 않고 누르는 영역만 넓힙니다. relative가 없으면 아랫줄의 글이 그 여백을 덮습니다 */
const LINK_CLASS = 'relative py-3.5 underline underline-offset-4';

const CONTACT_ADDRESS = 'privacy@cafe-masters.com';
/** 7번과 8번에 함께 나옵니다 */
const CONTACT_EMAIL = (
  <a href={`mailto:${CONTACT_ADDRESS}`} className={LINK_CLASS}>
    {CONTACT_ADDRESS}
  </a>
);

export interface IPolicyLink {
  href: string;
  children: ReactNode;
}

/** 맡긴 회사의 처리방침 */
function PolicyLink({ href, children }: IPolicyLink) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={LINK_CLASS}
    >
      {children}
      <span className="sr-only"> (새 탭)</span>
    </a>
  );
}

/** 개인정보 처리방침의 글 */
export default function PrivacyPolicy() {
  return (
    <div className="pb-2 wrap-break-word break-keep">
      <div className="flex flex-col gap-2 pb-3.5 text-[15px] leading-[1.6] text-ink-muted">
        <p>
          CAFE MASTERS는 카페에서 카드를 모으고 기록하는 서비스입니다. 서비스를
          제공하는 데 필요한 정보만 받고, 아래에 적은 목적으로만 씁니다.
        </p>
        <p>
          운영자: windowook
          <br />
          시행일: <Unconfirmed>시행일</Unconfirmed>
        </p>
      </div>

      <Section title="1. 받는 정보와 쓰는 목적">
        <Items
          items={[
            {
              name: '이메일, 비밀번호',
              detail:
                '로그인, 이메일 인증, 비밀번호 재설정 같은 계정 관리에 씁니다. 비밀번호는 인증 서비스가 암호화해 보관하며, 운영자도 원래 비밀번호를 알 수 없습니다.',
            },
            {
              name: '구글, 카카오로 로그인할 때 넘어오는 정보',
              detail:
                '구글은 이메일, 이름, 프로필 사진 주소, 계정 식별 번호이고, 카카오는 이메일, 닉네임, 프로필 사진 주소, 계정 식별 번호입니다. 로그인과 계정 확인에 쓰며, 앱 화면에서는 이메일 외에 쓰지 않습니다.',
            },
            {
              name: '닉네임, 캐릭터',
              detail: '프로필의 이름표를 보여 주는 데 씁니다.',
            },
            {
              name: '카드 기록',
              detail:
                '카페의 이름·주소·좌표, 수집한 날짜, 뽑은 재질, 별점, 코멘트, 먹은 메뉴, 분위기, 사진입니다. 컬렉션과 지도에 보여 주는 데 씁니다. 별점부터 사진까지는 직접 남긴 것만 저장합니다.',
            },
            {
              name: '북마크',
              detail:
                '북마크한 카페의 이름·주소·좌표입니다. 지도에 보여 주는 데 씁니다.',
            },
            {
              name: '현재 위치',
              detail:
                '근처 카페를 찾고, 카드를 수집하거나 팩을 열 때 카페에 있는지 확인하는 데 씁니다. 저장하지 않습니다. 자세한 내용은 2번에 있습니다.',
            },
            {
              name: '문의할 때 보내는 정보',
              detail:
                '이메일 주소와 문의 내용입니다. 답변과 요청 처리에 씁니다.',
            },
            {
              name: '접속할 때 자동으로 생기는 정보',
              detail:
                'IP 주소, 브라우저와 기기 종류, 접속 시각, 연 화면의 주소, 화면을 여는 데 걸린 시간입니다. 요청을 전달하고, 보안을 지키고, 오류를 찾고, 방문 수와 속도를 재는 데 씁니다. 맡긴 회사들이 로그로 남깁니다.',
            },
          ]}
        />
      </Section>

      <Section title="2. 위치 정보">
        <p>
          위치 좌표는 저장하지 않습니다. 앱을 쓰는 동안에만 기기의 메모리에
          두고, 앱을 닫으면 사라집니다. 다만 다음 두 경우에는 좌표가 기기 밖으로
          전송됩니다.
        </p>
        <ul className="list-disc space-y-1.5 pl-[18px] text-ink-muted">
          <li>
            근처 카페를 찾거나 카페 이름을 검색할 때: 장소 검색을 제공하는
            카카오에 전송됩니다.
          </li>
          <li>
            카드를 수집하거나 팩을 열 때: 카페 200m 안에 있는지 확인하려고 CAFE
            MASTERS 서버에 전송됩니다. 확인한 후에는 남기지 않습니다.
          </li>
        </ul>
        <p>
          위치는 허용했을 때만 씁니다. 허용한 후에도 브라우저나 기기의 설정에서
          언제든 끌 수 있고, 끄더라도 카페 이름으로 찾아 미개봉 팩으로 담을 수
          있습니다.
        </p>
      </Section>

      <Section title="3. 보관 기간과 삭제">
        <Items
          items={[
            {
              name: '계정 정보, 카드 기록',
              detail: '계정을 삭제할 때까지 보관합니다.',
            },
            {
              name: '북마크',
              detail: '북마크를 해제하거나 계정을 삭제할 때까지 보관합니다.',
            },
            {
              name: '사진',
              detail:
                '기록에서 사진을 바꾸거나 지우면 이전 사진을 바로 삭제합니다. 사진은 주소를 아는 사람이면 누구나 열 수 있는 저장소에 보관합니다.',
            },
            { name: '현재 위치', detail: '보관하지 않습니다.' },
            {
              name: '문의할 때 보내는 정보',
              detail: '답변을 마친 후 1년간 보관하고 삭제합니다.',
            },
            {
              name: '접속 로그',
              detail:
                'Vercel의 실행 로그는 1시간, Supabase의 로그는 1일 동안 남습니다. 그 외의 로그와 측정값은 각 회사의 방침을 따릅니다. Cloudflare와 Vercel의 자세한 내용은 5번에 있습니다.',
            },
            {
              name: '백업',
              detail:
                '데이터베이스를 자동으로 백업하지 않습니다. 기록의 구조를 바꿀 때 만든 코멘트 사본은 30일 후에 삭제합니다. 그 전에 삭제를 요청하면 사본도 함께 삭제합니다.',
            },
          ]}
        />
      </Section>

      <Section title="4. 처리를 맡긴 곳">
        <p>
          서비스를 운영하는 데 필요한 일을 아래 회사에 맡깁니다. 여기에 적은 곳
          외에는 개인정보를 제공하지 않습니다.
        </p>
        <Items
          items={[
            {
              name: 'Supabase',
              detail:
                '데이터베이스, 로그인, 사진 보관을 맡깁니다. 정보는 대한민국 서울에 있습니다.',
            },
            {
              name: 'Vercel',
              detail:
                '웹사이트 호스팅과 화면 속도 측정을 맡깁니다. 서버 기능은 대한민국 서울에서 실행하고, 전달망과 로그는 해외에 있습니다.',
            },
            {
              name: 'Cloudflare',
              detail:
                '웹사이트로 가는 모든 요청의 전달과 보안, 쿠키를 쓰지 않는 방문 측정, 문의 메일의 전달을 맡깁니다. 해외 거점에서도 요청을 처리합니다.',
            },
            {
              name: 'Resend',
              detail:
                '인증 메일과 비밀번호 재설정 메일을 보내는 일을 맡깁니다. 메일은 일본에서 보내고, 기록은 미국에 보관합니다.',
            },
            {
              name: '카카오',
              detail:
                '지도 표시와 장소 검색을 맡깁니다. 검색어, 검색에 쓰는 위치, IP 주소가 전송됩니다.',
            },
            {
              name: 'Google',
              detail:
                '문의 메일의 보관(Gmail)을 맡깁니다. 메일은 해외에 보관됩니다.',
            },
          ]}
        />
        <p>
          구글이나 카카오로 로그인하면 그 회사의 로그인 화면을 거칩니다. 의견
          보내기와 버그 제보는 구글 설문으로 연결되며, 설문에 적은 내용은 구글에
          저장됩니다.
        </p>
      </Section>

      <Section title="5. 해외로 옮기는 정보">
        <p>
          아래 네 회사에 맡긴 일은 전부 또는 일부가 해외에서 처리됩니다. 서비스
          제공 계약을 이행하는 데 필요한 처리위탁과 보관이며, 개인정보 보호법
          제28조의8 제1항 제3호에 따라 이 처리방침에 공개합니다.
        </p>
        <div className="flex flex-col gap-2.5">
          <Company
            name="Cloudflare"
            items={[
              {
                name: '이전받는 곳',
                detail: 'Cloudflare, Inc. 개인정보 문의: dpo@cloudflare.com',
              },
              {
                name: '옮기는 항목',
                detail:
                  'IP 주소, 브라우저와 기기 종류, 접속 시각, 연 화면의 주소. 웹사이트로 가는 요청이 모두 거쳐 가므로, 앱에서 저장하는 내용과 로그인 쿠키, 수집할 때의 위치도 전달하는 과정에서 지나갑니다. 문의 메일을 보내면 그 이메일 주소와 내용도 지나갑니다.',
              },
              {
                name: '나라, 시기와 방법',
                detail: (
                  <>
                    해외 거점. 미국을 거치는 것을 확인했습니다. 앱을 열거나 쓸
                    때마다, 그리고 문의 메일을 보낼 때 네트워크로 전송됩니다. 그
                    외 나라는{' '}
                    <PolicyLink href={EXTERNAL_PATHS.CLOUDFLARE_PRIVACY}>
                      Cloudflare의 개인정보 처리방침
                    </PolicyLink>
                    을 따릅니다.
                  </>
                ),
              },
              {
                name: '이용 목적',
                detail:
                  '요청의 전달과 보안, 쿠키를 쓰지 않는 방문 측정, 문의 메일의 전달',
              },
              {
                name: '보유 기간',
                detail: (
                  <>
                    <PolicyLink href={EXTERNAL_PATHS.CLOUDFLARE_PRIVACY}>
                      Cloudflare의 개인정보 처리방침
                    </PolicyLink>
                    을 따릅니다.
                  </>
                ),
              },
            ]}
          />
          <Company
            name="Vercel"
            items={[
              {
                name: '이전받는 곳',
                detail: 'Vercel Inc. 개인정보 문의: privacy@vercel.com',
              },
              {
                name: '옮기는 항목',
                detail:
                  'IP 주소, 브라우저와 기기 종류, 접속 시각, 연 화면의 주소, 화면을 여는 데 걸린 시간. 전달망을 거치는 요청의 내용도 전달하는 과정에서 지나갑니다.',
              },
              {
                name: '나라, 시기와 방법',
                detail: (
                  <>
                    해외의 전달망과 로그 보관 장소. 미국을 거치는 것을
                    확인했습니다. 앱을 열거나 쓸 때마다 네트워크로 전송됩니다.
                    그 외 나라는{' '}
                    <PolicyLink href={EXTERNAL_PATHS.VERCEL_PRIVACY}>
                      Vercel의 개인정보 처리방침
                    </PolicyLink>
                    을 따릅니다.
                  </>
                ),
              },
              {
                name: '이용 목적',
                detail: '화면의 전달, 오류 확인, 화면 속도 측정',
              },
              {
                name: '보유 기간',
                detail: (
                  <>
                    실행 로그는 1시간입니다. 측정값과 그 외의 로그는{' '}
                    <PolicyLink href={EXTERNAL_PATHS.VERCEL_PRIVACY}>
                      Vercel의 개인정보 처리방침
                    </PolicyLink>
                    을 따릅니다.
                  </>
                ),
              },
            ]}
          />
          <Company
            name="Resend"
            items={[
              {
                name: '이전받는 곳',
                detail:
                  'Resend를 운영하는 Plus Five Five, Inc. 개인정보 문의: privacy@resend.com',
              },
              {
                name: '옮기는 항목',
                detail:
                  '이메일 주소, 메일의 내용(인증 코드와 링크), 보낸 시각과 전달 기록',
              },
              {
                name: '나라, 시기와 방법',
                detail:
                  '일본과 미국. 메일은 일본에서 보내고, 기록은 미국에 보관합니다. 이메일로 가입하거나 비밀번호 재설정을 요청할 때 네트워크로 전송됩니다.',
              },
              {
                name: '이용 목적',
                detail: '인증 메일과 비밀번호 재설정 메일의 발송',
              },
              {
                name: '보유 기간',
                detail: '메일과 전달 기록은 30일, 백업은 7일 동안 남습니다.',
              },
            ]}
          />
          <Company
            name="Google"
            items={[
              {
                name: '이전받는 곳',
                detail: 'Google LLC. 개인정보 문의: googlekrsupport@google.com',
              },
              {
                name: '옮기는 항목',
                detail: '문의 메일을 보낸 이메일 주소와 메일의 내용',
              },
              {
                name: '나라, 시기와 방법',
                detail: (
                  <>
                    해외에 있는 Google의 데이터 센터. 문의 메일을 보낼 때
                    네트워크로 전송됩니다. 나라는{' '}
                    <PolicyLink href={EXTERNAL_PATHS.GOOGLE_PRIVACY}>
                      Google의 방침
                    </PolicyLink>
                    을 따릅니다.
                  </>
                ),
              },
              {
                name: '이용 목적',
                detail: '문의 메일의 수신과 보관',
              },
              {
                name: '보유 기간',
                detail: (
                  <>
                    답변을 마친 후 1년. 삭제한 후 Google에 남는 기간은{' '}
                    <PolicyLink href={EXTERNAL_PATHS.GOOGLE_PRIVACY}>
                      Google의 방침
                    </PolicyLink>
                    을 따릅니다.
                  </>
                ),
              },
            ]}
          />
        </div>
        <p>
          옮기는 것을 원하지 않으면 앱을 쓰지 않거나, 7번의 방법으로 계정 삭제를
          요청할 수 있습니다. 웹사이트로 가는 요청이 모두 Cloudflare와 Vercel을
          거치므로, 두 회사로 옮기는 것을 거부하면 서비스를 이용할 수 없습니다.
        </p>
        <p>
          Resend로는 이메일로 가입하거나 비밀번호 재설정을 요청할 때만 옮깁니다.
          원하지 않으면 구글이나 카카오로 가입할 수 있습니다.
        </p>
        <p>
          문의 메일은 보낼 때만 Google로 옮깁니다. 보내지 않아도 앱을 쓸 수
          있습니다.
        </p>
      </Section>

      <Section title="6. 쿠키와 기기에 저장하는 정보">
        <p>
          광고나 방문 추적을 위한 쿠키는 쓰지 않습니다. 방문 수와 화면 속도는
          쿠키 없이 잽니다.
        </p>
        <Items
          items={[
            {
              name: '로그인 쿠키',
              detail:
                '로그인을 유지하는 데 씁니다. 로그아웃하면 지워집니다. 브라우저에서 쿠키를 막으면 로그인할 수 없습니다.',
            },
            {
              name: '브라우저 저장소',
              detail:
                '고른 테마, 위치를 허용한 적이 있는지, 이름표를 바로 보여 주기 위한 계정 정보(계정 번호, 이메일, 닉네임, 캐릭터, 관리자 여부)를 둡니다. 계정 정보는 로그아웃하면 지워집니다. 가입 중에는 인증 코드를 확인할 이메일을 잠시 둡니다.',
            },
            {
              name: '임시 보관 파일',
              detail:
                '화면을 빨리 열기 위해 이미지와 최근에 불러온 목록을 브라우저에 잠시 둡니다. 브라우저의 사이트 데이터를 지우면 함께 지워집니다.',
            },
          ]}
        />
      </Section>

      <Section title="7. 이용자의 권리">
        <p>
          자기 개인정보를 보거나, 고치거나, 삭제하거나, 처리를 멈추도록 요청할
          수 있습니다. 카드 기록과 캐릭터는 앱에서 직접 고칠 수 있습니다. 앱에
          계정 삭제 화면이 없으므로 삭제는 아래로 요청해 주세요.
        </p>
        <p>
          요청 방법: {CONTACT_EMAIL}
          <br />
          요청받은 날부터 10일 이내에 처리합니다.
        </p>
        <p>만 14세 이상만 가입할 수 있습니다.</p>
      </Section>

      <Section title="8. 문의">
        <p>
          개인정보 보호책임자: CAFE MASTERS 운영팀
          <br />
          문의: {CONTACT_EMAIL}
        </p>
        <p>
          개인정보 침해에 관한 상담은 개인정보침해신고센터(국번 없이 118,
          privacy.kisa.or.kr)에서도 받을 수 있습니다.
        </p>
      </Section>

      <Section title="9. 안전하게 지키는 방법">
        <ul className="list-disc space-y-1.5 pl-[18px] text-ink-muted">
          <li>
            비밀번호는 되돌릴 수 없게 암호화하고, 정보는 암호화된 연결로
            주고받습니다.
          </li>
          <li>
            계정 정보와 카드 기록은 다른 이용자가 볼 수 없게 막습니다. 사진은
            3번에 적은 대로 보관합니다.
          </li>
          <li>관리 도구에는 운영자만 접속합니다.</li>
        </ul>
      </Section>

      <Section title="10. 내용이 바뀔 때">
        <p>
          이 처리방침이 바뀌면 시행하기 전에 이 페이지에 바뀐 내용과 시행일을
          알립니다.
        </p>
      </Section>
    </div>
  );
}
