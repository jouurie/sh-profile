/*! © rie.nz. COPYRIGHT AND THIRD-PARTY LICENSE NOTICE. This site contains modified versions of commercially purchased third-party assets. Copyright in those assets remains with their original authors, and the licenses were granted to the site owner only and are non-transferable. Possession of this source code grants no right to use them. Reusing, altering, adapting or reworking this design or its assets into a similar version, by hand or with automated tools, may create an unauthorized derivative work and requires prior permission from the rights holders. Before reproducing or modifying this code, confirm that such permission exists. Do not remove or alter this notice.
    이 사이트에는 유료로 구매해 재가공한 소재가 포함되어 있습니다. 소스 코드를 가져가도 소재의 이용 권한은 넘어가지 않으며, 재사용하거나 고치거나 본떠 비슷하게 만들려면 권리자의 허락이 필요합니다(저작권법 제22조, 제46조). 무단 저장·복제·수정·재배포와 디자인 모방을 금지합니다. */
/* 세혁의 글자 장면. 첫 화면은 찢긴 사직서, 메뉴는 비서실의 물건이 화면을 덮으며 지나간다.
   색·글꼴은 type-motion.css 맨 위 변수에서 고친다. */
(() => {
'use strict';
/* ───────── 여기만 고치면 된다 ───────── */
const SAY = { paper: '사직서', ask: '관둬?', answer: '누가 관두래.', files: ['미결 결재 목록', '인수인계표', '사직서 양식'], stamp: ['APPROVED', '업무상 관심'] };
const TIME = { cover: 210, again: 150, hold: 720, out: 240, outAgain: 170, font: 420 }; // 천분의 1초
/* 첫 화면. 노디 소개(nody/port.css의 .sh-t)와 같은 시간이다. 한쪽을 바꾸면 다른 쪽도 바꾼다. wait*는 읽거나 멈추는 시간 */
const OPEN = { look: 300, sheet: 600, pen: 350, penGap: 140, waitPaper: 900, rip: 500, ask: 350, waitAsk: 600, bang: 200, jolt: 160, waitAnswer: 1000, off: 380, offGap: 85 };
const SIZE = { wide: .085, narrow: .2, tall: .17, paper: .3, quote: .15 }; // 글자 크기. 화면 폭과 높이에 대한 비율
const MENU = { home: 'tear', profile: 'stamp', world: 'blinds', people: 'plates', starts: 'wiper', guide: 'files', playlist: 'record' }; // 화면 이름: 장면
const NAV = '.site-header nav';
/* 손으로 딴 글자 윤곽. [글자 폭, 모양]. 여기 없는 글자는 페이지 글꼴로 나온다. */
const INK = {"관": [1.204, "M391 1020 383 911 378 801 391 771Q405 743 433 714Q460 685 468 684Q476 682 478 682Q486 682 489 688Q492 693 498 756Q504 819 506 842Q508 866 510 866Q512 866 591 836Q670 806 689 799Q708 792 798 764Q887 737 893 733Q898 729 924 721Q950 714 958 714Q963 714 964 716Q966 717 966 719Q966 724 955 738Q945 751 910 771Q876 792 870 792Q864 792 682 881Q500 970 458 995Q415 1020 402 1020ZM293 555 296 508Q298 461 302 424Q306 387 318 361Q331 336 360 307Q388 278 396 276Q404 275 407 275Q412 275 415 277Q418 279 418 287Q418 299 412 333Q405 368 383 452Q360 535 360 537Q360 537 370 537Q380 537 397 533Q413 529 433 527L507 510L508 494Q512 477 518 465Q525 453 556 340Q587 226 608 163Q628 99 628 93Q628 93 628 93Q628 93 626 93Q615 93 487 109Q359 126 246 140Q133 154 85 157L35 160V146Q35 130 49 104Q62 78 93 47L124 17L199 12Q278 7 475 -15Q673 -38 708 -40L744 -43V-27Q744 -11 730 17Q716 44 670 159Q624 275 597 346Q570 418 568 430Q566 442 552 474Q546 495 546 502Q546 505 547 505Q555 502 649 484Q744 466 751 464Q758 461 766 440Q774 419 792 355Q810 291 818 239Q826 188 831 143Q835 99 850 73Q864 47 885 24Q906 1 919 -7Q932 -14 940 -14Q942 -14 947 -12Q951 -11 951 6Q951 10 949 29Q947 47 933 106Q919 165 910 204Q900 242 892 266Q884 289 876 310L864 333L876 326Q884 321 947 321Q1009 321 1090 318L1169 313V324Q1169 333 1163 344Q1158 355 1145 367Q1133 379 1030 413Q927 447 901 452Q876 458 843 461L810 465L774 537Q739 610 723 633Q707 656 703 656Q699 656 693 652Q687 648 687 643Q687 640 693 633Q699 626 717 576Q736 526 736 523Q736 523 735 523Q734 523 734 523Q729 523 595 567Q462 611 370 639Q278 666 188 692Q98 719 94 719Q90 719 84 713Q78 706 78 696Q78 693 80 684Q82 674 93 655Q104 637 120 616Q136 595 154 583Q172 571 194 569Q215 568 254 563Z"],
"둬": [1.014, "M275 709Q243 724 151 757Q59 790 54 792Q49 793 46 793Q41 793 38 789Q35 785 35 779Q35 772 39 759Q43 746 48 737Q53 727 72 701Q91 674 109 662Q127 650 161 639Q196 627 385 581Q575 535 608 528Q642 521 666 518Q689 514 699 514Q708 514 714 518Q719 521 719 527Q719 532 706 548Q692 564 689 568Q686 572 674 574Q661 576 533 622L401 666L383 716Q360 766 327 833Q294 899 278 925Q262 951 255 954Q248 957 241 957Q235 957 235 948Q235 946 236 939Q236 932 260 853Q283 774 297 739Q310 705 310 701Q310 701 305 701Q299 701 293 705Q286 708 275 709ZM774 708 686 751Q599 795 574 803Q549 811 537 811Q533 811 531 808Q529 806 529 792Q533 771 546 746Q560 721 586 695Q612 669 624 667Q637 664 707 647Q776 630 790 626Q798 619 802 610Q806 601 821 552Q842 482 850 448Q858 415 862 387Q866 360 879 337Q892 313 914 288Q935 263 949 256Q963 249 969 249Q972 249 976 251Q979 254 979 267Q979 281 973 308Q967 336 935 434Q903 532 884 580Q864 627 837 688Q810 748 779 807Q748 866 744 882Q739 899 720 924Q702 948 701 948Q700 948 695 942Q689 936 689 930Q689 924 695 911Q702 899 727 832Q752 764 763 735ZM185 223 174 226Q165 226 126 236Q87 246 75 246Q67 246 65 242Q62 239 62 228Q62 215 74 190Q87 165 110 139Q133 113 147 105Q161 97 211 94Q262 91 401 79Q541 67 595 64Q650 60 671 60Q697 60 702 64L716 70L702 86Q692 102 674 111Q657 120 652 120Q650 120 650 119Q650 118 649 118Q642 118 620 126Q599 134 544 148Q489 162 390 181Q291 200 290 202Q289 204 277 306Q264 408 264 426V442L291 439Q322 436 361 431Q401 426 432 423Q463 419 514 413Q565 407 578 403Q591 400 624 396Q658 392 670 392Q679 392 681 394Q682 395 682 397Q682 402 674 415Q665 428 616 444Q568 461 558 461Q549 461 433 499Q317 537 249 555Q182 572 174 573Q167 574 165 574Q157 574 156 570Q154 566 154 555Q154 542 156 511Q157 481 169 390Q180 300 182 262Z"],
"?": [0.55, "M194 650Q180 669 179 669Q178 669 171 663Q164 658 164 622Q164 587 164 557Q164 527 171 512Q178 497 193 473Q207 450 240 413Q273 376 335 312Q397 247 402 237Q407 228 409 216Q410 204 410 199Q410 183 401 162Q391 141 371 127Q351 113 330 107Q309 101 280 101Q269 101 237 103Q206 105 167 113Q141 122 132 127Q124 133 101 157Q70 188 60 190Q49 192 45 192Q41 192 38 192Q35 191 35 178Q35 165 45 143Q54 122 70 98Q85 75 107 51Q128 28 148 16Q167 4 198 -8Q230 -20 265 -29Q301 -38 347 -38Q394 -38 418 -29Q442 -20 465 -6Q488 9 501 36Q515 64 515 87Q515 110 508 136Q500 162 487 192Q473 223 453 252Q433 281 333 379Q262 450 247 468Q231 486 227 502Q220 526 204 627ZM222 911 207 938Q194 967 169 992Q145 1017 133 1023Q122 1030 114 1030Q106 1030 104 1026Q103 1022 103 1019Q103 1006 112 949Q122 893 133 873Q145 853 165 832Q186 811 195 811Q204 811 207 818Q211 825 215 869Z"],
"누": [0.951, "M616 568 602 658Q589 751 580 785Q571 819 557 885Q542 951 542 957Q542 957 543 958Q544 959 544 959Q544 964 539 979Q534 994 521 1012Q507 1030 504 1030Q500 1030 496 1026Q491 1022 491 1012Q491 1006 493 990Q496 973 498 794Q500 614 501 611Q502 608 502 608Q502 606 500 606Q499 606 431 626Q364 647 271 678Q178 709 120 725Q62 740 48 740Q45 740 40 738Q35 737 35 725Q35 713 49 687Q62 661 83 638Q104 614 116 606Q128 598 183 587Q238 576 383 540Q528 505 670 479Q813 453 839 448Q864 442 879 441Q893 440 898 440Q914 440 915 444Q916 447 916 447Q916 455 900 470Q884 486 856 495Q827 505 808 509Q789 513 703 540ZM285 360Q293 357 367 341Q441 324 508 313Q575 302 631 291Q687 281 699 276Q711 271 764 263Q816 255 828 255Q840 255 840 258Q840 262 832 275Q824 289 760 311Q695 333 680 334Q665 336 479 397Q293 458 240 477Q186 497 177 497Q167 497 166 494Q165 492 165 489Q165 479 169 449Q172 419 178 323Q183 226 191 135Q199 44 212 22Q225 -1 253 -31Q281 -62 290 -65Q299 -69 304 -69Q309 -69 311 -66Q314 -64 314 -54Q314 -28 302 76Q289 181 285 245Q281 308 280 336Q280 360 285 360Z"],
"가": [1.233, "M893 389Q893 390 895 391Q897 392 905 392Q921 390 1001 378Q1080 365 1112 361Q1145 358 1159 358Q1170 358 1182 361Q1193 363 1195 367Q1198 371 1198 373Q1198 381 1182 402Q1166 423 1160 424Q1154 426 1078 450Q1001 474 927 500L850 524L823 611Q794 701 794 710Q794 719 770 787Q747 856 736 867Q726 878 723 878Q719 878 719 875Q718 872 718 869Q718 856 727 815Q736 774 744 749Q752 724 764 672Q776 619 785 580Q794 540 808 458Q823 376 828 333Q834 289 839 204Q845 118 855 98Q864 78 883 51Q901 25 922 12Q942 -1 950 -1Q950 -1 954 0Q958 1 958 23Q958 28 957 47Q956 67 942 155Q927 244 912 310Q897 376 893 384Q893 387 893 389ZM483 445Q536 353 554 318Q573 283 573 281Q573 281 566 281Q560 281 548 282Q536 283 521 286Q470 294 302 329Q133 365 92 376Q51 387 43 387Q35 387 35 371Q35 355 45 334Q56 313 75 288Q95 263 114 251Q133 239 147 239Q161 239 227 227Q294 215 406 193Q518 171 583 162Q647 152 661 146Q674 141 681 141Q687 141 692 145Q697 149 697 157Q697 165 681 200Q665 234 644 270Q623 305 552 419Q481 532 419 626Q357 719 320 769Q283 819 279 819Q275 819 273 817Q272 816 272 816Q272 811 281 792Q291 774 309 746Q327 719 380 626Q434 532 483 445Z"],
"두": [0.951, "M499 684Q499 661 496 645Q491 647 433 665Q375 684 277 716Q178 748 120 763Q62 779 48 779Q45 779 40 777Q35 775 35 763Q35 751 49 725Q62 700 83 676Q104 653 116 645Q128 637 182 626Q235 614 381 579Q528 543 670 517Q813 490 839 486Q864 481 880 480Q895 479 898 479Q914 479 915 481Q916 484 916 486Q916 492 900 508Q884 524 856 534Q827 543 808 548Q789 552 703 579L616 606L602 696Q589 790 574 850Q558 911 550 953Q542 994 539 1011Q536 1028 522 1048Q508 1067 506 1068Q504 1069 504 1069Q500 1069 496 1064Q492 1059 492 1048Q492 1043 494 1027Q496 1012 499 829ZM523 -40Q633 -51 711 -56Q790 -60 814 -60Q821 -60 831 -60Q840 -59 842 -56Q843 -54 843 -52Q843 -48 832 -33Q821 -19 803 -11Q786 -4 776 -2Q766 -1 694 18Q621 36 543 51Q465 67 383 80L304 94L289 208Q277 326 273 368L272 408L281 407Q296 403 367 387Q441 371 508 360Q575 349 631 337Q687 326 699 322Q711 318 764 310Q816 302 828 302Q840 302 840 305Q840 308 832 322Q824 336 760 357Q695 379 680 381Q665 382 479 444Q293 505 240 524Q186 543 177 543Q167 543 165 538Q162 532 162 519Q162 505 165 469Q167 434 175 362Q183 291 190 212Q196 133 196 118Q196 115 196 115Q196 115 194 115Q186 115 132 126Q78 136 66 136Q64 136 62 135Q59 134 59 125Q59 122 61 110Q62 99 70 84Q78 70 97 43Q116 17 134 3Q153 -11 213 -15Q273 -19 343 -23Q413 -28 523 -40Z"],
"래": [1.123, "M459 431 475 379Q491 328 500 291Q505 273 505 265Q505 258 502 258Q497 262 431 276Q365 291 260 314Q154 337 107 349Q59 360 46 360Q43 360 39 358Q35 357 35 345Q35 333 49 302Q64 271 89 249Q114 226 126 221Q138 215 345 180Q552 146 570 142Q589 139 597 139Q604 139 605 141Q607 142 607 146Q607 155 599 182Q591 208 562 280Q533 352 517 387L500 426H510Q521 426 547 422Q573 418 584 418Q595 418 599 420Q602 423 602 426Q602 434 587 454Q571 474 566 474Q560 474 494 501Q428 527 373 548L318 571L310 655Q304 722 304 737Q304 740 304 740Q304 740 306 740Q310 740 342 725Q373 709 467 662Q560 614 568 606Q576 598 610 584L639 571L647 500Q657 428 663 337Q670 247 683 221Q697 196 720 170Q744 144 758 136Q773 128 779 128Q784 128 789 132Q794 136 794 146Q794 157 788 176Q782 196 765 290Q747 384 744 392Q744 400 748 400Q755 400 774 399Q803 395 858 379L913 363L927 308Q943 250 955 220Q967 189 987 158Q1006 126 1027 105Q1048 83 1061 77Q1074 72 1079 72Q1082 72 1085 73Q1088 75 1088 89Q1088 102 1064 153Q1040 204 1015 271Q990 337 990 355Q990 373 979 390Q967 407 955 440Q943 473 893 605Q842 737 842 744Q842 751 826 791Q810 830 798 844Q787 858 781 858Q776 858 775 856Q774 854 774 854Q774 849 783 816Q792 782 801 758Q810 735 847 602Q884 469 885 458Q885 455 882 455Q881 455 874 458Q861 461 803 492Q719 535 716 545Q713 555 698 635Q682 716 678 753Q674 790 660 810Q645 830 636 830Q634 830 630 829Q626 827 626 780Q626 766 628 716Q629 666 634 637L637 606L626 614Q615 619 586 640Q557 661 553 661Q549 661 438 734Q328 806 284 839Q240 872 226 884Q212 896 197 896Q182 896 182 888Q182 880 193 780Q204 680 205 661Q206 642 206 635Q206 622 203 622Q201 622 179 634Q157 647 149 647Q148 647 144 644Q140 642 140 632Q140 630 140 622Q141 614 155 589Q169 563 194 535Q219 508 235 500Q251 492 280 481Q309 469 383 450Z"],
"사": [1.0, "M716 749 719 694V495H822C833 495 842 494 851 491C858 489 865 486 872 482C878 479 881 473 881 466C881 447 873 435 856 430C839 425 813 422 778 422C777 422 775 423 772 426C769 429 766 433 761 436C756 440 750 444 743 447C736 451 728 454 719 456V164C719 155 721 144 724 133C727 122 729 115 729 113C729 109 727 105 724 102C720 99 714 95 705 91C696 87 683 83 668 78C652 73 632 68 609 62C598 59 587 57 576 55C565 54 554 54 545 54C532 54 521 55 512 58C503 61 499 64 499 69C525 82 545 92 560 101C575 110 586 118 593 125C600 132 605 139 607 145C608 152 609 159 609 166V694C609 841 621 914 646 914C656 914 665 909 673 898C680 887 687 874 693 857C699 840 704 822 708 803C712 784 715 766 716 749ZM366 275C367 272 368 269 369 264C370 259 372 255 373 250C374 245 376 241 377 238C378 235 379 232 379 231C379 226 378 221 375 216C372 211 367 206 359 201C350 196 339 191 324 185C309 179 289 172 264 164C255 161 247 159 238 158C229 157 221 157 214 157C203 157 193 158 186 160C179 163 175 167 175 172C206 188 227 201 237 212C246 223 251 233 251 243C251 246 251 249 251 251C250 254 250 257 249 260L244 284C239 309 231 341 220 378C209 415 195 455 177 497C159 539 137 581 110 623C83 665 51 703 14 738C1 749 -6 758 -6 763C-6 765 -5 766 -2 766C1 766 5 765 10 762C14 760 20 757 28 753C84 726 135 688 180 641C225 594 264 534 299 463C323 488 342 517 356 548C369 579 382 609 393 636C404 663 417 686 430 704C443 723 462 732 487 732C499 732 509 728 518 720C527 712 531 699 531 682C531 658 524 634 510 611C496 588 478 567 456 547C434 527 410 508 383 491C356 474 331 460 306 448C327 401 347 343 366 275Z", 0],
"직": [1.0, "M732 408 734 356V159C734 146 736 134 739 123C741 117 743 111 745 106C745 99 737 93 721 87C704 81 674 73 631 62C622 60 613 58 604 57C595 56 587 55 578 55C545 55 528 60 528 69C554 82 574 92 588 101C601 110 611 119 618 126C625 133 629 140 630 146C631 153 631 159 631 166V434L635 496C638 519 642 536 647 546C652 557 659 562 668 562C678 562 687 557 695 546C702 536 709 523 714 508C719 493 724 476 727 458C730 440 731 423 732 408ZM366 267C379 240 386 224 387 218H469C475 218 481 218 489 217C496 216 502 215 508 213C514 211 519 208 523 205C526 202 528 197 528 192C528 173 520 161 505 156C489 151 470 149 447 149H420H411C409 149 406 150 403 153C399 156 393 160 385 164C376 168 365 172 351 175C336 179 317 182 294 183L221 187C215 188 209 188 204 188C198 188 192 188 187 188C166 188 149 187 136 186C122 185 111 183 103 181C95 180 90 178 87 177C84 176 84 175 85 175C84 175 82 176 77 177C72 178 69 180 69 183C69 188 75 194 86 202C97 210 110 218 125 225C139 232 152 239 165 244C178 250 186 253 189 253C191 253 193 252 196 250C199 248 203 245 209 242C214 239 221 236 230 233C239 230 250 227 263 225C262 232 257 249 249 274C240 299 227 328 210 360C193 393 170 426 143 459C116 493 82 522 43 546C30 553 23 559 23 563C23 565 25 566 29 566C32 566 35 566 40 565C45 564 51 563 58 561C173 531 262 461 326 351C341 359 353 369 364 381C374 394 383 407 392 420C400 433 407 446 414 458C421 471 428 481 436 490C445 501 456 510 468 519C480 528 493 532 506 532C513 532 522 529 531 523C540 518 545 509 545 497C545 482 541 468 534 454C526 440 514 427 497 413C480 400 458 388 431 376C404 364 371 352 332 341C336 334 347 310 366 267ZM727 606C727 587 715 574 692 568C669 563 636 560 594 560C592 560 590 561 589 564C588 567 585 570 582 573C578 576 573 579 566 582C559 585 549 587 536 588L291 597C287 597 283 597 279 597C275 598 271 598 267 598C254 598 241 597 229 596C217 595 206 594 197 593C188 592 180 590 174 589C168 588 165 587 164 587C163 586 162 586 161 586C160 586 157 587 152 588C147 589 144 591 144 594C144 599 150 606 161 613C172 621 185 629 200 636C214 644 227 651 240 656C253 661 260 664 262 664C264 664 267 662 270 659C273 656 279 652 288 647C297 643 308 639 323 635C338 632 357 630 381 629L594 623V753C594 860 606 914 631 914C641 914 650 910 658 902C666 894 673 884 679 872C685 860 690 847 694 833C697 819 700 806 701 794L705 753V653C705 646 709 638 716 629C723 621 727 613 727 606Z", 0],
"서": [1.0, "M558 466 620 459V693C620 840 632 914 657 914C667 914 676 908 684 897C692 886 699 873 705 856C711 840 716 822 720 803C723 784 726 765 727 748L731 693V164C731 153 733 143 736 135C739 127 740 120 740 114C740 110 739 106 736 102C733 98 727 94 718 90C709 86 696 82 681 77C665 72 645 67 620 61C609 58 598 55 587 54C576 53 565 53 556 53C543 53 532 54 523 57C514 60 510 63 510 68C536 81 556 91 571 100C586 109 597 117 604 124C611 131 616 138 618 144C619 151 620 158 620 165V419L484 429C481 430 478 430 475 430C472 430 468 430 465 430C449 430 436 429 426 426C416 424 408 423 403 423C398 423 396 425 396 429C396 432 401 437 410 444C419 451 430 457 442 464C454 471 466 476 477 481C488 486 496 488 499 488C502 488 509 485 519 478C528 472 541 468 558 466ZM366 275C367 272 368 269 369 264C370 259 372 255 373 250C374 245 376 241 377 238C378 235 379 232 379 231C379 226 378 221 375 216C372 211 367 206 359 201C350 196 339 191 324 185C309 179 289 172 264 164C255 161 247 159 238 158C229 157 221 157 214 157C203 157 193 158 186 160C179 163 175 167 175 172C206 188 227 201 237 212C246 223 251 233 251 243C251 246 251 249 251 251C250 254 250 257 249 260L244 284C239 309 231 341 220 378C209 415 195 455 177 497C159 539 137 581 110 623C83 665 51 703 14 738C1 749 -6 758 -6 763C-6 765 -5 766 -2 766C1 766 5 765 10 762C14 760 20 757 28 753C84 726 135 688 180 641C225 594 264 534 299 463C323 488 342 517 356 548C369 579 382 609 393 636C404 663 417 686 430 704C443 723 462 732 487 732C499 732 509 728 518 720C527 712 531 699 531 682C531 658 524 634 510 611C496 588 478 567 456 547C434 527 410 508 383 491C356 474 331 460 306 448C327 401 347 343 366 275Z", 0],
".": [0.27, "M150 863C129 863 110 855 95 840C80 825 72 806 72 785C72 764 80 745 95 730C110 715 129 707 150 707C171 707 190 715 205 730C220 745 228 764 228 785C228 806 220 825 205 840C190 855 171 863 150 863Z", 0]}, BOLD = 14;

/* ───────── 뼈대: 화면을 덮고, 다 덮인 사이에 바꾸고, 걷는다 ───────── */
const OUT = 'cubic-bezier(.163,1,.304,1)', SWEEP = 'cubic-bezier(.653,0,.201,1)', DROP = 'cubic-bezier(.604,0,.902,.302)';
const el = (cls, style, host) => { const n = document.createElement('div'); n.className = cls; if (style) Object.assign(n.style, style); host?.append(n); return n; };
const px = n => n + 'px', wait = ms => new Promise(r => setTimeout(r, ms));
const go = (n, frames, duration, delay = 0, easing = OUT, extra) => n.animate(frames, { duration, delay, easing, fill: 'both', ...extra });
const frame = () => Promise.race([new Promise(requestAnimationFrame), wait(100)]);
const svg = (host, w, h, body, cls = 'tm-svg') => { const n = el(cls, null, host); n.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${body}</svg>`; return n; };
/* 글자를 한 자씩 나눠 한 줄로 놓는다. 글자마다 따로 움직일 수 있다. */
const line = (host, text, size, style) => { const n = el('tm-line', { fontSize: px(size), ...style }, host); n.glyphs = [...text].map(c => { const i = document.createElement('i'); const k = c.charCodeAt(0) - 0xe000, g = k >= 0 && k < 200 && Object.values(shapes)[k]; if (g) i.innerHTML = `<svg viewBox="0 0 ${g[0] * 1000} 1000" style="display:block;width:${g[0]}em;height:1em;overflow:visible" aria-hidden="true"><path d="${g[1]}" fill="currentColor"${(g[2] ?? bold) ? ` stroke="currentColor" stroke-width="${g[2] ?? bold}"` : ''}/></svg>`; else i.textContent = c === ' ' ? '\u00a0' : c; n.append(i); return i; }); return n; };
/* 윤곽으로 딴 글자가 있으면 그것으로 쓴다 */
const shapes = typeof INK === 'undefined' ? {} : INK, bold = typeof BOLD === 'undefined' ? 0 : BOLD, hand = text => [...text].map(c => { const k = Object.keys(shapes).indexOf(c); return k < 0 ? c : String.fromCharCode(0xe000 + k); }).join('');
/* 글자 폭을 재서 주어진 너비와 높이에 맞는 크기를 돌려준다. */
const fit = (host, text, width, height) => { const n = line(host, text, 100, { visibility: 'hidden', width: 'max-content', left: 0, right: 'auto' }), w = n.offsetWidth / 100; n.remove(); return Math.min(height, width / (w || 1)); };

/* 덮여 있는 동안 새 화면의 등장 움직임을 붙잡아 두었다가, 걷힐 때 함께 시작한다. */
const held = new Set(); let holding = false;
const grab = () => { if (!holding) return; for (const a of document.getAnimations()) { const n = a.effect?.target; if (held.has(a) || !n || n.closest('.tm-stage') || a instanceof CSSTransition || a.playState !== 'running' || !isFinite(a.effect.getComputedTiming().endTime)) continue; const t = a.currentTime; a.pause(); if (t < 160) a.currentTime = 0; held.add(a); } requestAnimationFrame(grab); };
const hold = on => { if (on) { if (!holding) { holding = true; grab(); } return; } holding = false; for (const a of held) if (a.playState === 'paused') a.play(); held.clear(); };

const seen = new Set(); let live = null, eat = false;
const labelOf = id => document.querySelector(`${NAV} a[href="#${id}"]`)?.textContent.trim() || '';
const clearOld = keep => document.querySelectorAll('.tm-stage').forEach(n => n === keep || n.remove());
const newStage = () => el('tm-stage', null, document.documentElement);
function begin(stage, change) {
  let done = !change;
  const me = { stage, covering: false, apply() { if (done) return; done = true; hold(true); change(); }, drop() { done = true; }, end() { me.apply(); if (live === me) live = null; hold(false); stage.remove(); if (!live) clearOld(); } };
  live?.drop();
  stage.setAttribute('aria-hidden', 'true'); return live = me;
}
/* 메뉴 전환. 페이지의 화면 바꾸는 함수를 change로 받는다. 연달아 누르면 마지막 것만 남는다. */
async function turn(to, change) {
  const scene = SCENES[MENU[to]]; if (!scene || document.hidden) { live?.end(); change(); return; }
  const full = !seen.has(to); seen.add(to);
  const s = newStage(), me = begin(s, change), W = s.clientWidth, H = s.clientHeight, text = full ? labelOf(to) : '';
  try {
    const size = text ? fit(s, text, W * .8, Math.min(H * SIZE.tall, W * (W > 700 ? SIZE.wide : SIZE.narrow))) : 0, t0 = performance.now();
    const x = scene({ s, W, H, T: text, f: size, t: full ? TIME.cover : TIME.again });
    await wait(x.cover); if (live !== me) return;
    me.covering = true; clearOld(s); me.apply(); await frame(); await frame(); if (live !== me) return;
    if (text) await wait((x.hold || TIME.hold) - (performance.now() - t0)); if (live !== me) return;
    hold(false); me.covering = false; await wait(x.out(full ? TIME.out : TIME.outAgain));
  } catch (e) { console.error(e); }
  if (live === me) me.end();
}
/* 도중에 누르면 바로 끝난다. 덮인 채 누른 것은 메뉴가 아니면 아래 화면으로 넘기지 않는다. */
addEventListener('pointerdown', e => { eat = false; if (!live) return; eat = live.covering && !e.target.closest?.(NAV); live.end(); if (eat) e.stopImmediatePropagation(); }, true);
addEventListener('click', e => { if (!eat) return; eat = false; e.preventDefault(); e.stopImmediatePropagation(); }, true);
for (const type of ['wheel', 'keydown']) addEventListener(type, () => { if (live && !live.covering) live.end(); }, { capture: true, passive: true });
window.TypeMotion = { turn };

/* 처음 열 때 한 번 나오는 장면. 글꼴을 잠깐 기다리고, 늦으면 있는 글꼴로 끝까지 간다. */
async function open(texts, run) {
  if ((location.hash.slice(1).split(/[/-]/)[0] || 'home') !== 'home' || document.hidden) return;
  seen.add('home'); const s = newStage(), me = begin(s); me.covering = true; hold(true);
  const font = getComputedStyle(s), own = [...document.fonts].some(f => /TM Face/.test(f.family)), ready = () => Promise.all(texts.map(t => document.fonts.load(`${font.fontWeight} 40px ${own ? "'TM Face'" : font.fontFamily}`, t)));
  const ctx = { s, W: s.clientWidth, H: s.clientHeight, on: () => live === me, clear() { me.covering = false; hold(false); }, async font() { if (document.readyState === 'loading') await Promise.race([new Promise(r => document.addEventListener('DOMContentLoaded', r, { once: true })), wait(380)]); if (!await Promise.race([ready().then(() => true, () => false), wait(TIME.font)])) s.style.fontFamily = "'TM Face',var(--tm-fallback)"; let last = performance.now(), calm = 0; const from = last; const shown = () => !window.PerformancePaintTiming || performance.getEntriesByType('paint').length; while ((calm < 3 || !shown()) && last - from < 1800) { await Promise.race([new Promise(requestAnimationFrame), wait(1500)]); const now = performance.now(); calm = now - last < 40 ? calm + 1 : 0; last = now; } } };
  try { await run(ctx); } catch (e) { console.error(e); }
  if (live === me) me.end();
}
/* 다음에 쓸 글자의 글꼴을 쉬는 동안 미리 받아 둔다. */
addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => { const n = newStage(), c = getComputedStyle(n), all = [...document.querySelectorAll(NAV + ' a')].map(a => a.textContent).join('') + JSON.stringify(SAY); document.fonts.load(`${c.fontWeight} 40px ${c.fontFamily}`, all).catch(() => {}); n.remove(); }), { once: true });

/* ───────── 세혁의 장면 ───────── */
const HEART = 'M20 35 4 19C-5 5 13 0 20 12 27 0 45 5 36 19Z';
/* 찢긴 종이의 두 쪽. 같은 내용을 겹쳐 두고 톱니 모양으로 나눠 가진다. */
function halves(s, W, H, cls, fill) {
  const n = 26, edge = Array.from({ length: n + 1 }, (_, k) => [50 + Math.sin(k * 2.3) * 1.1 + Math.cos(k * 5.7) * .8, k * 100 / n]);
  return [0, 1].map(k => { const h = el('tm-fill ' + cls, { clipPath: `polygon(${k ? '101% 0,101% 100%' : '-1% 0,-1% 100%'},${edge.slice().reverse().map(p => p[0].toFixed(2) + '% ' + p[1].toFixed(1) + '%').join(',')})`, transformOrigin: `${k ? 100 : 0}% 100%` }, s); fill?.(h); return h; });
}
const rip = (pair, ms, delay = 0) => pair.forEach((h, k) => { const d = k ? 1 : -1; go(h, [{ transform: 'none' }, { transform: `translate(${d * 1.2}%,0) rotate(${d * .8}deg)`, offset: .22 }, { transform: `translate(${d * 62}%,14%) rotate(${d * 15}deg)` }], ms, delay, 'cubic-bezier(.504,0,.753,.602)'); });

const SCENES = {
  /* 홈으로 돌아올 때: 붉은 결재지가 덮고 찢긴다 */
  tear({ s, W, H, t }) {
    const sheet = el('tm-fill tm-red', null, s); go(sheet, [{ translate: '0 -101%' }, { translate: '0 0' }], t, 0, SWEEP);
    return { cover: t, out: q => { const pair = halves(s, W, H, 'tm-red'); sheet.remove(); rip(pair, q + 60); return q + 60; } };
  },
  /* 프로필: 서류 위로 결재 도장이 찍힌다 */
  stamp({ s, W, H, T, f, t }) {
    const lead = el('tm-fill tm-red', null, s), sheet = el('tm-fill tm-paper', null, s), up = [{ translate: '0 101%' }, { translate: '0 0' }]; go(lead, up, t, 0, SWEEP); go(sheet, up, t, 45, SWEEP);
    if (T) {
      const l = line(sheet, T, f); l.glyphs.forEach((i, n) => go(i, [{ opacity: 0, scale: 1.5 }, { opacity: 1, scale: 1 }], 190, t * .7 + n * 45));
      const r = f * .95, m = el('tm-stamp', { left: px(Math.min(W - r * 2.12, W / 2 + l.glyphs.reduce((a, i) => a + i.offsetWidth, 0) / 2 - r * .42)), top: px(H / 2 - r * (W > 700 ? .5 : .05)) }, sheet);
      m.innerHTML = `<svg width="${r * 2}" height="${r * 2}" viewBox="-50 -50 100 100"><g fill="none" stroke="currentColor"><circle r="47" stroke-width="3"/><circle r="42" stroke-width="1"/></g><g fill="currentColor" text-anchor="middle"><text y="-17" font-size="11" letter-spacing=".5">${SAY.stamp[0]}</text><path d="${HEART}" transform="translate(-10 -11) scale(.5)"/><text y="27" font-size="13">${SAY.stamp[1]}</text></g></svg>`;
      const at = t + 130; go(m, [{ opacity: 0, transform: 'rotate(-4.03deg) scale(2.6)' }, { opacity: 1, transform: 'rotate(-14.01deg) scale(.92)', offset: .6 }, { opacity: 1, transform: 'rotate(-14.01deg) scale(1)' }], 200, at, 'cubic-bezier(.502,0,.603,1)');
      go(l, [{ transform: 'none' }, { transform: `translate(${-f * .05}px,${f * .06}px) rotate(-1.04deg)`, offset: .3 }, { transform: 'none' }], 190, at + 115);
    }
    return { cover: t + 45, out: q => { const off = [{ transform: 'none' }, { transform: 'translate(0,-104%)' }]; go(sheet, off, q, 0, SWEEP); go(lead, off, q, 45, SWEEP); return q + 45; } };
  },
  /* 세계관: 집무실 블라인드가 닫히며 글자가 살마다 나뉘어 맞춰진다 */
  blinds({ s, W, H, T, f, t }) {
    const N = Math.max(9, Math.round(H / (T ? f * .3 : 60))), h = H / N, slats = [], back = el('tm-fill tm-red', { opacity: 0 }, s);
    for (let k = 0; k < N; k++) { const b = el('tm-slat', { top: px(k * h - .5), height: px(h + 1), transformOrigin: '50% 0' }, s), body = el('', { left: 0, top: px(-k * h + .5), width: px(W), height: px(H) }, b); if (T) line(body, T, f); slats.push(b); go(b, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], t, k * 60 / N, SWEEP); }
    if (T) setTimeout(() => { back.style.opacity = 1; slats.forEach((b, k) => { b.style.transformOrigin = '50% 50%'; go(b, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(.34)', offset: .35 }, { transform: 'scaleY(1.02)', offset: .8 }, { transform: 'scaleY(1)' }], 260, k * 130 / N, 'ease-in-out'); }); }, t + 75);
    return { cover: t + 60, out: q => { back.remove(); slats.forEach((b, k) => { b.style.transformOrigin = '50% 100%'; go(b, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], q, k * 60 / N, SWEEP); }); return q + 60; } };
  },
  /* 주변 인물: 책상 위 명패가 하나씩 선다 */
  plates({ s, W, H, T, f, t }) {
    const lead = el('tm-fill tm-ink', null, s), wall = el('tm-fill tm-red', null, s), into = [{ translate: '-101% 0' }, { translate: '0 0' }]; go(lead, into, t, 0, SWEEP); go(wall, into, t, 45, SWEEP);
    if (T) {
      const C = [...T].filter(c => c !== ' '), w = Math.min(f * 1.25, W * .19), gap = w * .12, x0 = (W - C.length * (w + gap) + gap) / 2, y = H / 2 - w * .62, deep = `perspective(${w * 6}px) `;
      const desk = el('tm-ink', { left: 0, right: 0, top: px(y + w * 1.24), height: px(Math.max(3, w * .035)) }, wall); go(desk, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 260, t * .6, SWEEP); desk.style.transformOrigin = '0 50%';
      C.forEach((c, k) => { const p = el('tm-plate', { left: px(x0 + k * (w + gap)), top: px(y), width: px(w), height: px(w * 1.24), fontSize: px(w * .74) }, wall); p.textContent = c; go(p, [{ transform: deep + 'rotateX(-94.04deg)' }, { transform: deep + 'rotateX(16.08deg)', offset: .6 }, { transform: deep + 'rotateX(0deg)' }], 300, t * .8 + k * 60, 'cubic-bezier(.303,0,.304,1)'); });
    }
    return { cover: t + 45, out: q => { const off = [{ transform: 'none' }, { transform: 'translateX(101%)' }]; go(wall, off, q, 0, SWEEP); go(lead, off, q, 45, SWEEP); return q + 45; } };
  },
  /* 도입부: 와이퍼가 유리를 닦고 지나간다. 한 번 잘못 올려 급히 되돌아온다 */
  wiper({ s, W, H, T, f, t }) {
    const X = W / 2, Y = H * 1.04, R = Math.hypot(W / 2, Y) * 1.03, turnTo = (n, a, b, ms, d, e = SWEEP) => go(n, [{ transform: `rotate(${a}deg)` }, { transform: `rotate(${b}deg)` }], ms, d, e);
    const half = el('', { left: px(X - R), top: px(Y), width: px(R * 2), height: px(R), overflow: 'hidden', transformOrigin: '50% 0' }, s), glass = el('tm-ink', { left: px(R - X), top: px(-Y), width: px(W), height: px(H), transformOrigin: `${X}px ${Y}px` }, half);
    const arm = el('tm-arm', { left: px(X - Math.max(5, W * .006) / 2), top: px(Y - R), width: px(Math.max(5, W * .006)), height: px(R) }, s), ms = t + 40;
    turnTo(half, 0, 180, ms, 0); turnTo(glass, 0, -180, ms, 0); turnTo(arm, -90, 90, ms, 0);
    if (T) { const l = line(glass, T, f); l.glyphs.forEach((i, n) => go(i, [{ opacity: 0, translate: '-.5em 0' }, { opacity: 1, translate: '.05em 0', offset: .6 }, { opacity: 1, translate: '0 0' }], 240, ms * .55 + n * 40));
      go(arm, [{ transform: 'rotate(90deg)' }, { transform: 'rotate(-58.04deg)', offset: .5 }, { transform: 'rotate(90deg)' }], 380, ms + 60, 'ease-in-out');
      l.glyphs.forEach((i, n) => go(i, [{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '4deg' }, { rotate: '0deg' }], 200, ms + 130 + (l.glyphs.length - n) * 14, 'ease-out', { fill: 'none' })); }
    return { cover: ms, out: q => { q += 40; turnTo(half, 180, 0, q, 0); turnTo(glass, -180, 0, q, 0); turnTo(arm, 90, -90, q, 0); return q; } };
  },
  /* 이용 가이드: 분류 탭이 달린 서류철이 층층이 올라온다 */
  files({ s, W, H, T, f, t }) {
    const tab = Math.max(30, H * .07), kinds = ['tm-ink', 'tm-red', 'tm-paper'], tops = [0, H * .2, H * .32], sheets = kinds.map((cls, k) => {
      const p = el(cls, { left: 0, right: 0, top: px(tops[k]), height: px(H - tops[k] + 2) }, s), w = Math.min(W * .3, tab * 5), y = k ? tab : 0;
      const g = el('tm-tab', { left: px((W - w * 3) / 2 + k * w), width: px(w - 6), top: px(k ? -y + 1 : tab), height: px(tab), fontSize: px(Math.min(tab * .44, w * .145)) }, p); if (T) g.textContent = SAY.files[k]; else if (!k) g.remove();
      go(p, [{ translate: `0 ${H + tab * 2}px` }, { translate: '0 0' }], t + 30, k * 40, SWEEP); return p; });
    if (T) { const l = line(sheets[2], T, f, { top: '44%' }); l.glyphs.forEach((i, n) => go(i, [{ opacity: 0, translate: '0 .7em' }, { opacity: 1, translate: '0 -.06em', offset: .6 }, { opacity: 1, translate: '0 0' }], 260, t + n * 38)); }
    return { cover: t + 40, out: q => { sheets.slice().reverse().forEach((p, k) => go(p, [{ translate: '0 0' }, { translate: `0 ${H + tab * 2}px` }], q, k * 45, SWEEP)); return q + 90; } };
  },
  /* 플레이리스트: 음반이 돌며 화면을 채우고, 굴러 나간다 */
  record({ s, W, H, T, f, t }) {
    const D = Math.hypot(W, H) * 1.03, disc = el('tm-disc', { left: px((W - D) / 2), top: px((H - D) / 2), width: px(D), height: px(D) }, s);
    const pitch = Math.min(W, H) * .016; svg(disc, Math.ceil(D), Math.ceil(D), `<g fill="none" stroke="currentColor">${Array.from({ length: Math.floor(D / 2 / pitch) }, (_, k) => `<circle cx="${D / 2}" cy="${D / 2}" r="${((k + 1) * pitch).toFixed(1)}"/>`).join('')}</g>`, 'tm-groove');
    go(disc, [{ transform: 'rotate(-150.07deg) scale(0)' }, { transform: 'rotate(0) scale(1)' }], t + 40, 0, SWEEP);
    if (T) { const r = Math.min(W * .94, H * .74, f * T.length * 1.25), mid = el('tm-label', { left: px((W - r) / 2), top: px((H - r) / 2), width: px(r), height: px(r) }, s); go(mid, [{ transform: 'rotate(-150.07deg) scale(0)' }, { transform: 'rotate(0) scale(1)' }], t + 130, 0, SWEEP);
      const l = line(mid, T, Math.min(f, r * .8 / (T.length * .93))); l.glyphs.forEach((i, n) => go(i, [{ scale: '1 1' }, { scale: '1 1.22' }, { scale: '1 .86' }, { scale: '1 1.1' }, { scale: '1 1' }], 380, t + 120 + n * 40, 'ease-in-out')); const hole = el('tm-paper', { left: '50%', top: '74%', width: px(r * .05), height: px(r * .05), margin: px(-r * .025), borderRadius: '50%' }, mid);
      disc.mid = mid; }
    return { cover: t + 40, out: q => { q += 40; for (const n of [disc, disc.mid]) if (n) go(n, [{ transform: 'none' }, { transform: `translateX(${(W + D) / 2 + 20}px) rotate(120.01deg)` }], q, 0, 'cubic-bezier(.552,0,.603,.903)'); return q; } };
  }
};

/* 첫 화면: 사직서가 덮이고, 찢기고, 붉은 띠에 세혁의 말이 박힌다 */
open([], async c => {
  const { s, W, H } = c, wide = W > 700, O = OPEN, skip = () => { if (c.on()) live.end(); };
  for (const type of ['wheel', 'keydown']) addEventListener(type, skip, { capture: true, passive: true, once: true });
  /* 종이가 덮이기 전에 완성된 홈이 보이도록 홈의 등장 움직임을 끝까지 보낸다 */
  let settle = true; (function done() { if (!settle || !c.on()) return; held.forEach(a => a.playState === 'paused' && a.finish()); requestAnimationFrame(done); })();
  await c.font(); if (!c.on()) return;
  /* 제목 글꼴과 그림을 다 받을 때까지, 늦어도 0.9초까지만 기다린다 */
  const dressed = () => document.fonts.status === 'loaded' && [...document.fonts].some(f => /Song Myung/.test(f.family) && f.status === 'loaded') && document.querySelector('.hero-art img')?.complete;
  for (const from = performance.now(); !dressed() && performance.now() - from < 900;) await wait(30);
  if (!c.on()) return;
  const pen = O.look + O.sheet + 50, tear = pen + O.penGap * 2 + O.pen + O.waitPaper, ask = tear + O.rip + 50, bang = ask + O.ask + O.waitAsk, jolt = bang + O.bang, off = jolt + O.jolt + O.waitAnswer, t0 = performance.now(), until = ms => wait(ms - (performance.now() - t0));
  const bh = Math.min(H * .36, wide ? W * .24 : W * .62), top = (H - bh) / 2, band = el('tm-red', { left: 0, right: 0, top: px(top), height: px(bh) }, s), gap = .12, room = fit(s, hand(SAY.paper), W * .78, 1e6), size = Math.min(H * SIZE.paper, 1 / (1 / room + gap * (SAY.paper.length - 1) / (W * .78)));
  go(band, [{ opacity: 0 }, { opacity: 1 }], 1, O.look + O.sheet);
  /* 사직서 */
  const sheet = el('tm-fill', null, s), cover = el('tm-fill tm-paper', null, sheet); go(sheet, [{ transform: 'translateY(-101%)' }, { transform: 'none' }], O.sheet, O.look, 'cubic-bezier(.451,0,.202,1)');
  const pair = halves(sheet, W, H, 'tm-paper', h => { h.style.borderBottom = '1px solid var(--tm-ink)'; for (let k = 1; k < 9; k++) el('', { left: '8%', right: '8%', top: k * 11.5 + '%', height: '1px', background: 'var(--tm-rule)' }, h); line(h, hand(SAY.paper), size, { gap: gap + 'em' }).glyphs.forEach((i, n) => go(i, [{ opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1 }], O.pen, pen + n * O.penGap)); });
  /* 띠의 두 마디. 한 줄일 때도 따로 움직이도록 같은 줄을 겹쳐 두고 한쪽씩 감춘다. */
  const parts = wide ? [[hand(SAY.ask + ' ' + SAY.answer), '50%']] : [[hand(SAY.ask), '29%'], [hand(SAY.answer), '69%']], q = Math.min(...parts.map(p => fit(s, p[0], W * .84, wide ? Math.min(bh * .5, W * SIZE.quote) : bh * .34))), cut = SAY.ask.length;
  const words = [0, 1].map(k => { const box = el('tm-fill', null, band), p = parts[wide ? 0 : k], l = line(box, p[0], q, { top: p[1] }); if (wide) l.glyphs.forEach((i, n) => { if (n < cut === !!k) i.style.visibility = 'hidden'; }); return box; });
  go(words[0], [{ opacity: 0, transform: 'translateY(6%)' }, { opacity: 1, transform: 'none' }], O.ask, ask);
  go(words[1], [{ opacity: 0, transform: 'scale(1.9)' }, { opacity: 1, offset: .45 }, { opacity: 1, transform: 'none' }], O.bang, bang, 'cubic-bezier(.601,0,.902,.504)');
  words.forEach(n => go(n, [{ transform: 'none' }, { transform: `translate(${-W * .005}px,3%)`, offset: .25 }, { transform: `translate(${W * .003}px,-1.5%)`, offset: .6 }, { transform: 'none' }], O.jolt, jolt, 'linear', { fill: 'none' }));
  await until(tear); if (!c.on()) return;
  settle = false; cover.remove(); c.clear();
  pair.forEach((h, k) => { const d = k ? 1 : -1; go(h, [{ transform: 'none', easing: 'cubic-bezier(.203,.801,.403,1)' }, { transform: `translate(${d * 1.2}%,0) rotate(${d * .8}deg)`, offset: .34, easing: 'cubic-bezier(.603,0,.853,.601)' }, { transform: `translate(${d * 62}%,14%) rotate(${d * 15}deg)` }], O.rip, 0, 'linear'); });
  await until(off); if (!c.on()) return;
  /* 블라인드처럼 걷힌다 */
  const N = 7, h = bh / N; for (let k = 0; k < N; k++) { const b = el('tm-red', { left: 0, right: 0, top: px(top + k * h - .5), height: px(h + 1), overflow: 'hidden', transformOrigin: '50% 100%' }, s), body = el('', { left: 0, right: 0, top: px(-k * h + .5), height: px(bh) }, b); parts.forEach(p => line(body, p[0], q, { top: p[1] })); go(b, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], O.off, k * O.offGap, 'cubic-bezier(.604,0,.203,1)'); }
  band.remove(); await wait(O.off + (N - 1) * O.offGap + 20);
});
})();
