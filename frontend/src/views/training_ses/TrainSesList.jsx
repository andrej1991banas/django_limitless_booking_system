import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import BaseHeader from '../partials/BaseHeader';
import BaseFooter from '../partials/BaseFooter';
import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';

import UserData from '../plugin/UserData'
import Toast from '../plugin/Toast'
import CreateBooking from '../plugin/CreateBookingModal'

import { useAuthStore } from '../../store/auth';
import useAxios from '../../utils/useAxios';
import { InvalidTokenError } from 'jwt-decode';
import moment from 'moment';


function TrainingSessionList() {
    
    const { gym_id } = useParams();
    const [ emptySessionId, setEmptySessionId]  = useState(null);

    const [profile, setProfile] = useState([]);
    const [gym, setGym] = useState([]);
    const [sessions, setSessions] = useState([]);
    const [showAddModal, setShowAddModal] = useState({});

    const [showCreateModal, setShowCreateModal] = useState(false);
    const [createBooking, setCreateBooking] = useState(null);
    const [modalOpen, setModalOpen] = useState(false);
    const [selectedSessionBlocks, setSelectedSessionBlocks] = useState();
    const [error, setError] = useState(null);
    
    const days = ['Pondelok', 'Utorok', 'Streda', 'Štvrtok', 'Piatok'];
    const params = useParams()

   

    const { allUserData, loading: authLoading, setUser, setLoading, fetchUser } = useAuthStore();


    const fetchBookingUserData = async() => {
        await useAxios()
        .get(`member/profile/${UserData()?.user_id}/`)
        .then((res) => {
            setProfile(res.data);
        });
    };



   // Group sessions by day_of_the_week
  const sessionsByDay = days.reduce((acc, day) => {
        acc[day] = sessions.filter((session) => session.day_of_the_week === day);
        return acc;
    }, {});



  const fetchGymTrainingsData = async () => {
        await useAxios()
        .get(`training/sessions/${gym_id}/`)
        .then((res) => {
            setSessions(res.data);
        });
    };


    
  const handleButtonClick = (session_id) => {
                fetchBlockData(session_id);
            };


    
  const handleCancelTrainingClick = async(sessionOid, userId) => {
      const formdata = new FormData()

      formdata.append("user_id", userId);
      try{
        await useAxios().patch (`training/sessions/update/${sessionOid}/`, formdata)
      .then((res) => {
          console.log("treining zruseny",res.data)
            Toast().fire({
                icon: "success",
                title: "Trening bol zruseny"
                });
                fetchGymTrainingsData();
      });
      } catch (error) {
        console.log(error)
            };
      };


  const AutoCreateSession = async(startTime,trainDay,userId,owner,trainType) => {
      const formdata = new FormData()

      formdata.append("start_time", startTime);
      formdata.append("day_of_the_week", trainDay);
      formdata.append("created_by", userId);
      formdata.append("owner", owner);
      formdata.append("type", trainType);
      
      
      try{
        await useAxios().post(`training/create-session/`, formdata).then((res) => {
        console.log( "trening automatickz vytvoreny",res.data)
      })
      } catch (error) {
        console.log(error)
      };
    };



  const handleAutoCreateTrainingClick = async(sessionOid, userId,startTime,trainDay,owner,trainType) => {
      const formdata = new FormData()

      formdata.append("user_id", userId);
      try{
        await useAxios().patch(`training/sessions/update/${sessionOid}/`, formdata);
          console.log("Trening zapisany");
          Toast().fire({
            icon: "success",
            title: "Trening bol zapisany",
          });
      await AutoCreateSession(startTime,trainDay,userId,owner,trainType);
      handleCloseDetailsModal();
      fetchGymTrainingsData();
      } catch (error) {
        console.log(error)
            };
      };


  const handleClosureSession = async (sessionOid, userId, startTime, trainDay, owner, trainType) => {
      try {
        // Call both functions concurrently
        await Promise.all([
          handleButtonDBClick(sessionOid, userId),
          handleAutoCreateTrainingClick(sessionOid, userId, startTime, trainDay, owner, trainType)
        ]);
      } catch (error) {
        console.log("Error in button click handler:", error);
      };
    };


  
   const fetchBlockData = async (session_id) => {
    try {
        const response = await useAxios().get(`training/bookings/list/${session_id}/`);
        const data = response.data;

        // Always store session_id for use in case of null or empty data
        setEmptySessionId(session_id);

        // Check if res.data has data (not null and not empty array)
        if (data && data.length > 0) {
        setSelectedSessionBlocks(data);
        
        } else {
        // If res.data is null or empty array, set selectedSessionBlocks to empty array
        setSelectedSessionBlocks([]);
       
        }
    } catch (error) {
        console.error('Error fetching block data:', error);
        // On error, set default states
        setSelectedSessionBlocks([]);
        setEmptySessionId(session_id); // Still store session_id
    }
    };  




    useEffect(() => {
        fetchGymTrainingsData();
        fetchBookingUserData();
        
    }, []);


    const handleBookingCreation = async( gymId, memberId, sessionId ) => {
        const formdata = new FormData()

        formdata.append("gym_id", gymId);
        formdata.append("member_id", memberId);
        formdata.append("session_id", sessionId);


        try{
            await useAxios().post(`training/booking/creation/`, formdata).
        then((res) => {
            Toast().fire({
                icon: "success",
                title: res.data.message
                });
                
             fetchBlockData(sessionId);
        });
        } catch (error) {
            console.log(error)
            };
        };




    const handleBookingUpdate = async (blockSessionId, userId) => {
      const formdata = new FormData()

      formdata.append("user_id", userId);

      try {
            await useAxios().patch(`training/booking/update/${blockSessionId}/`, formdata)
            .then((res) => {
            console.log("update pre trainngblock",res.data)
            Toast().fire({
                icon: "success",
                title: "Trening bol zapisany"
                });
              handleCloseDetailsModal()
            })
        } catch (error) {
            console.log('Error updateing booking:', error);
            Toast().fire({
              icon: 'error',
              title: 'Nepodarilo sa zmenit rezervaciu'
            });
        }
    };


    const handleBookingDelete = async(blockSessionId, userId) => {
        const formdata = new FormData()

        formdata.append("user_id", userId);
        try {
            await useAxios().delete(`training/booking/delete/${blockSessionId}/`, formdata)
            .then((res) => {
            console.log(res.data)
            Toast().fire({
                icon: "success",
                title: "Rezervacia bola zrusena"
                });

                
            })
        } catch (error) {
            console.log('Error deleting booking:', error);
            Toast().fire({
              icon: 'error',
              title: 'Nepodarilo sa zrusit rezervaciu'
            });
        }
    };

    
    const handleButtonClickDelete = (blockSessionId, userId) => {
        handleBookingDelete(blockSessionId, userId);
        };



    const handleDBRecordCreate = async(sessionId, userId) => {
      const formdata = new FormData()

      formdata.append("training_session_oid", sessionId);
      formdata.append("user_id", userId);

      await useAxios().post(`training/db/create/`, formdata).then((res) => {
        console.log(res.data)
              Toast().fire({
                icon: "success",
                title: res.data.message
                });
        handleCloseDetailsModal()
      })
    };



    const handleButtonDBClick = (sessionId, userId) => {
      handleDBRecordCreate(sessionId, userId);
    };


    const handleUpdateMemberData = async (userId, sessionId) => {
      const formdata = new FormData()

      formdata.append("user_id", userId);
     
      try{
        await useAxios().patch(`training/member-update/training/`, formdata).then((res) => {

        fetchBlockData(sessionId);
        
      });
      } catch (error) {
        setError(error.response?.data?.error || 'Neuspesny zapis treningu!');
      };  
    };


    const handleButtonUpdateMemberClick = (userId, sessionId,blockSessionId) => {
      handleUpdateMemberData(userId, sessionId);
      handleBookingUpdate(blockSessionId,userId)
    };


    const handleShowAdd = (day) => {
        setShowAddModal((prev) => ({ ...prev, [day]: true }));
    };

    const handleCloseAdd = (day) => {
        setShowAddModal((prev) => ({ ...prev, [day]: false }));
    };

   

    const handleCloseDetailsModal = () => {
        setShowCreateModal(false);
        setSelectedSessionBlocks(null)
    };



  const getCardClass = (clientLevel) => {
    switch (clientLevel) {
            case 'Modry':
                return 'cardBlue';
            case 'Fialovy':
                return 'cardPurple';
            case 'Zlty':
                return 'cardYellow';
            case 'Zeleny':
                return 'cardGreen';
            case 'Cerveny':
                return 'cardRed';
            case 'Ruzovy':
                return 'cardOrange';
            case 'Cierny':
                return 'cardBlack';
            case 'Biely':
                return 'cardWhite';
            case 'Strieborny':
                return 'cardSilver';
            case 'Zlaty':
                return 'cardGold';
            default:
                return 'card2';
        }
    };
    
     // Use the first session for the title (adjust if you need a different logic for multiple sessions)
    

     
    
    console.log("id pre prihlaseneho usera", selectedSessionBlocks)
    console.log("testovaci selection", profile)



    return (
    <>
      <BaseHeader />
      <section className="container d-flex flex-column vh-100" style={{ marginTop: '150px' }}>
        <div className="row align-items-center justify-content-center g-0 h-lg-100 py-8">
          {/* Carousel */}
          <div id="carouselExampleCaptions" className="carousel slide">
            <div className="carousel-indicators">
              <button
                type="button"
                data-bs-target="#carouselExampleCaptions"
                data-bs-slide-to="0"
                className="active"
                aria-current="true"
                aria-label="Slide 1"
              ></button>
              <button
                type="button"
                data-bs-target="#carouselExampleCaptions"
                data-bs-slide-to="1"
                aria-label="Slide 2"
              ></button>
              <button
                type="button"
                data-bs-target="#carouselExampleCaptions"
                data-bs-slide-to="2"
                aria-label="Slide 3"
              ></button>
            </div>
            <div className="carousel-inner">
              <div className="carousel-item active">
                <div className="carousel-caption d-none d-md-block">
                  <h5>First slide label</h5>
                  <p>Some representative placeholder content for the first slide.</p>
                </div>
              </div>
              <div className="carousel-item">
                <div className="carousel-caption d-none d-md-block">
                  <h5>Second slide label</h5>
                  <p>Some representative placeholder content for the second slide.</p>
                </div>
              </div>
              <div className="carousel-item">
                <div className="carousel-caption d-none d-md-block">
                  <h5>Third slide label</h5>
                  <p>Some representative placeholder content for the third slide.</p>
                </div>
              </div>
            </div>
            <button
              className="carousel-control-prev"
              type="button"
              data-bs-target="#carouselExampleCaptions"
              data-bs-slide="prev"
            >
              <span className="carousel-control-prev-icon" aria-hidden="true"></span>
              <span className="visually-hidden">Previous</span>
            </button>
            <button
              className="carousel-control-next"
              type="button"
              data-bs-target="#carouselExampleCaptions"
              data-bs-slide="next"
            >
              <span className="carousel-control-next-icon" aria-hidden="true"></span>
              <span className="visually-hidden">Next</span>
            </button>
          </div>

          <div className="col-12">
            <div className="card2">
              {/* Tabs START */}
              <div className="card-header border-bottom px-4 pt-3 pb-0">
                <ul className="nav nav-bottom-line py-0" id="course-pills-tab" role="tablist">
                  {days.map((day, index) => (
                    <li className="nav-item me-2 me-sm-4" role="presentation" key={day}>
                      <button
                        className={`nav-link mb-2 mb-md-0 ${index === 0 ? 'active' : ''}`}
                        id={`course-pills-tab-${day}`}
                        data-bs-toggle="pill"
                        data-bs-target={`#course-pills-${day}`}
                        type="button"
                        role="tab"
                        aria-controls={`course-pills-${day}`}
                        aria-selected={index === 0}
                      >
                        <h3>{day}</h3>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              {/* Tabs END */}
              <div className="tab-content" id="course-pills-tabContent">
                {days.map((day, index) => (
                  <div
                    className={`tab-pane fade ${index === 0 ? 'show active' : ''}`}
                    id={`course-pills-${day}`}
                    role="tabpanel"
                    aria-labelledby={`course-pills-tab-${day}`}
                    key={day}
                  >
                    <div className="card">
                      <div className="card-header border-bottom p-0 pb-3">
                        <div className="d-sm-flex justify-content-between align-items-center">
                          <h4 className="mb-0 p-3">Tréningy - {day}</h4>
                          <button
                            type="button"
                            className="btn btn-primary me-3"
                            onClick={() => handleShowAdd(day)}
                          >
                            Vytvor novy trening <i className="fas fa-pen"></i>
                          </button>
                        </div>
                      </div>
                      <div className="card-body p-0 pt-3">
                       {sessionsByDay[day]?.length > 0 && sessionsByDay[day].some(session => session.show === true) ? (
                        <>
                          {sessionsByDay[day]
                            .filter(session => session.show === true)
                            .map((session) => (
                              <div className="row g-4 p-3" key={session.id}>
                                <div className="cardMain col-sm-11 col-xl-11 shadow p-3 m-3 rounded">
                                  <h4><strong>{session.start_time} - {session.type?.name}</strong></h4>
                                  <p><strong>Trener:</strong> {session.created_by?.full_name}</p>
                                  <div className="hstack gap-3 flex-wrap">
                                     {allUserData?.user_id === session.created_by?.id ? (
                                      <>
                                        <Button
                                          variant="primary"
                                          onClick={() => {
                                            handleButtonClick(session?.training_session_oid);
                                          }}
                                        >
                                          <i className="bi bi-pencil-square me-2" /> Rezervuj tréning 
                                        </Button>
                                        <Button
                                            variant="danger"
                                            onClick={() => {
                                              handleCancelTrainingClick(session?.training_session_oid, allUserData?.user_id);
                                            }}
                                          >
                                            <i className="bi bi-trash me-2" /> Zruš tréning
                                          </Button>
                                      </>
                                    ) : (
                                      <Button
                                        variant="primary"
                                        onClick={() => {
                                          handleButtonClick(session?.training_session_oid);
                                        }}
                                      >
                                        <i className="bi bi-pencil-square me-2" /> Rezervuj tréning
                                      </Button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                        </>
                      ) : (
                        <p className="mt-3 p-3">Žiadne tréningy v rozvrhu pre tento deň</p>
                      )}
                        <hr />
                      </div>
                    </div>

                    {/* Add Session Modal */}
                    <Modal show={showAddModal[day] || false} onHide={() => handleCloseAdd(day)} centered>
                      <Modal.Header closeButton>
                        <Modal.Title>
                          Add New Session - {day} <i className="fas fa-pen"></i>
                        </Modal.Title>
                      </Modal.Header>
                      <Modal.Body>
                        <form>
                          <div className="mb-3">
                            <label htmlFor={`sessionId-${day}`} className="form-label">
                              Session ID
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              id={`sessionId-${day}`}
                              name="id"
                            />
                          </div>
                          <div className="mb-3">
                            <label htmlFor={`sessionOid-${day}`} className="form-label">
                              Training Session OID
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              id={`sessionOid-${day}`}
                              name="training_session_oid"
                            />
                          </div>
                          <div className="mb-3">
                            <label htmlFor={`startTime-${day}`} className="form-label">
                              Start Time
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              id={`startTime-${day}`}
                              name="start_time"
                            />
                          </div>
                          <div className="mb-3">
                            <label htmlFor={`endTime-${day}`} className="form-label">
                              End Time
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              id={`endTime-${day}`}
                              name="end_time"
                            />
                          </div>
                          <div className="mb-3">
                            <label htmlFor={`type-${day}`} className="form-label">
                              Type
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              id={`type-${day}`}
                              name="type"
                            />
                          </div>
                          <div className="mb-3">
                            <label htmlFor={`createdBy-${day}`} className="form-label">
                              Created By
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              id={`createdBy-${day}`}
                              name="created_by"
                            />
                          </div>
                          <div className="mb-3">
                            <label htmlFor={`owner-${day}`} className="form-label">
                              Owner
                            </label>
                            <input
                              type="text"
                              className="form-control"
                              id={`owner-${day}`}
                              name="owner"
                            />
                          </div>
                          <Button
                            variant="secondary"
                            className="me-2"
                            onClick={() => handleCloseAdd(day)}
                          >
                            <i className="fas fa-arrow-left"></i> Close
                          </Button>
                          <Button type="submit" variant="primary">
                            Save Session <i className="fas fa-check-circle"></i>
                          </Button>
                        </form>
                      </Modal.Body>
                    </Modal>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Details Modal */}
          

          
          <Modal show={!!selectedSessionBlocks} onHide={handleCloseDetailsModal}>            
            <div
                className="modal"
                style={{
                    display: 'block',
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    zIndex: 1000,
                }}
                onClick={handleCloseDetailsModal} // Close on backdrop click
                >
                
                    
                <div
                    className="modal-content"
                    style={{
                    backgroundColor: 'var(--card-color)',
                    margin: '15% auto',
                    padding: '20px',
                    borderRadius: '30px',
                    maxWidth: '600',
                    width: '90%',
                    border: '1px solid var(--border-color)',
                    }}
                    onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
                >
                    <div className="modal-header border-bottom p-0 pb-3">
                        <div className="d-sm-flex justify-content-between align-items-center">
                        {/* Uncomment if you want to display session details */}
                        {/* <h3>
                            {selectedSessionBlocks && selectedSessionBlocks[0]?.training_ses?.start_time} at{' '}
                            {selectedSessionBlocks && selectedSessionBlocks[0]?.gym?.gym_name} with{' '}
                            {selectedSessionBlocks && selectedSessionBlocks[0]?.training_ses?.owner?.full_name} (
                            {selectedSessionBlocks && selectedSessionBlocks[0]?.training_ses?.day_of_the_week})
                        </h3> */}
                        <span
                            className="close"
                            onClick={handleCloseDetailsModal}
                            style={{ cursor: 'pointer', fontSize: '24px' }}
                        >
                            &times;
                        </span>
                        </div>
                    </div>
                    <div className="modal-body">
                        {selectedSessionBlocks && selectedSessionBlocks.length > 0 ? (
                        selectedSessionBlocks
                        .filter((session) => session.show === true)
                        .map((session, index) => (
                            <div
                            key={index}
                            className={`card ${getCardClass(session.user?.client_level)} p-2 mb-3 card2`}
                            style={{
                                display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                            }}
                            >
                            <h5>{session.user?.full_name}</h5>
                            <p>Pocet treningov: {session.user?.training_count}</p>
                            {session.user?.user?.membership?.active ? (
                              <p>Ostatok permanentky: {session.user?.user?.membership?.remaining_sessions}</p>
                            ) : (
                              <p>Ziadna permanentka</p>
                            )}

                            {(session.user?.user?.id === profile?.user?.id || profile?.user?.is_trainer )&& (
                                <button
                          onClick={() =>
                            handleButtonClickDelete(
                              session?.training_block_id,
                              session?.user?.user?.id,
                              session?.training_ses?.id
                            )
                          }
                          type="button"
                          className="btn btn-outline-danger btn-sm"
                          title="Zrus rezervaciu"
                        >
                          <i className="bi bi-trash me-1" />
                        </button>
                            )}

                            {profile?.user?.is_trainer === true && (                               
                                <button
                                onClick= {() => handleButtonUpdateMemberClick(
                                  session?.user?.user?.id,
                                  session?.training_ses?.training_session_oid,
                                  session?.training_block_id,
                                )}
                                type="button"
                                className="btn btn-outline-success"
                                >
                                <i className="bi bi-check me-1" /> Zapis rezervaciu
                                </button>
                            )}
                            
                            

                            </div>
                        ))
                        ) : (
                        <p>Na trening nie je zatial nikto prihlaseny !</p>
                        )}
                    </div>

                    {selectedSessionBlocks && selectedSessionBlocks.length > 0 ?
                        <Button
                            variant="primary"
                            onClick= {() => handleBookingCreation(
                                selectedSessionBlocks[0]?.gym?.id, 
                                profile?.member_id,
                                selectedSessionBlocks[0]?.training_ses?.training_session_oid, 
                                // console.log("onclick test ", selectedSessionBlocks[0]?.gym?.id,)
                            )}
                        >
                            <i className="bi bi-pencil-square me-2" /> Vytvor rezervaciu
                    </Button>
                     : 

                        <Button
                            variant="primary"
                            onClick= {() => handleBookingCreation(
                                sessions[0]?.owner?.id, 
                                profile?.member_id,
                                emptySessionId
                                
                            )}
                        >
                            <i className="bi bi-pencil-square me-2" /> Vytvor rezervaciu
                    </Button>
                     }

                     <>
                     {profile?.user?.is_trainer === true && (
                      <button
                        onClick={() => handleClosureSession(
                          selectedSessionBlocks[0]?.training_ses?.training_session_oid || emptySessionId,
                          profile?.user?.id,
                          selectedSessionBlocks[0]?.training_ses?.start_time,
                          selectedSessionBlocks[0]?.training_ses?.day_of_the_week,
                          selectedSessionBlocks[0]?.training_ses?.owner?.facility?.gym_id,
                          selectedSessionBlocks[0]?.training_ses?.type?.id
                        )}
                        type="button"
                        className="btn btn-outline-secondary"
                      >
                        <i className="bi bi-check me-1" /> Uzavri treningovu hodinu
                      </button>
                    )}
                    </>
                    
                    
                </div>
                </div>


          </Modal>
          
          
        </div>
      </section>
      <BaseFooter />
    </>
  );
}

export default TrainingSessionList;